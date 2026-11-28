import crypto from "crypto";
import { ethers } from "ethers";
import { prisma } from "../prisma";
import { TARGET_CHAIN_ID } from "../../config/network";
import { extractSessionToken, normalizeAddress } from "./validation";

const NONCE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

export class WalletService {
  /**
   * Generate a single-use, domain- and chain-bound authentication nonce backed by the database.
   */
  static async generateNonce(
    address: string,
    domain: string = process.env.NEXT_PUBLIC_APP_DOMAIN || "dsmcoin.app",
    chainId: number = TARGET_CHAIN_ID
  ): Promise<{ nonce: string; message: string; expiresAt: number }> {
    const checksumAddress = ethers.getAddress(address.trim());
    const normalizedAddress = checksumAddress.toLowerCase();
    const nonce = crypto.randomBytes(16).toString("hex");
    const now = new Date();
    const expiresAtDate = new Date(now.getTime() + NONCE_TTL_MS);

    const message = [
      `${domain} wants you to sign in with your BNB Smart Chain account:`,
      checksumAddress,
      "",
      "Sign this message to authenticate with DSM Coin Web3 Portal.",
      "",
      `URI: https://${domain}`,
      `Version: 1`,
      `Chain ID: ${chainId}`,
      `Nonce: ${nonce}`,
      `Issued At: ${now.toISOString()}`,
      `Expiration Time: ${expiresAtDate.toISOString()}`,
    ].join("\n");

    await prisma.user.upsert({
      where: { address: normalizedAddress },
      update: {},
      create: { address: normalizedAddress },
    });

    // Invalidate previous unconsumed nonces for this address
    await prisma.walletSession.updateMany({
      where: {
        address: normalizedAddress,
        sessionToken: null,
        revokedAt: null,
      },
      data: { revokedAt: now },
    });

    await prisma.walletSession.create({
      data: {
        address: normalizedAddress,
        nonce,
        message,
        expiresAt: expiresAtDate,
      },
    });

    return { nonce, message, expiresAt: expiresAtDate.getTime() };
  }

  /**
   * Verify a wallet signature against the exact stored nonce message and issue a persistent session.
   */
  static async verifySignature(
    address: string,
    signature: string
  ): Promise<{ success: boolean; sessionToken?: string; address?: string; expiresAt?: Date; error?: string }> {
    try {
      const normalizedAddress = normalizeAddress(address);
      const now = new Date();

      const pendingNonce = await prisma.walletSession.findFirst({
        where: {
          address: normalizedAddress,
          sessionToken: null,
          revokedAt: null,
          expiresAt: { gt: now },
        },
        orderBy: { createdAt: "desc" },
      });

      if (!pendingNonce || !pendingNonce.message) {
        return { success: false, error: "Authentication nonce expired or not requested for this address." };
      }

      const recoveredAddress = ethers.verifyMessage(pendingNonce.message, signature);
      if (recoveredAddress.toLowerCase() !== normalizedAddress) {
        return { success: false, error: "Cryptographic signature does not match wallet address." };
      }

      const sessionToken = `dsm_sess_${crypto.randomBytes(32).toString("hex")}`;
      const sessionExpiresAt = new Date(Date.now() + SESSION_TTL_MS);

      // Consume the nonce by binding it to the issued session token
      const updated = await prisma.walletSession.updateMany({
        where: {
          id: pendingNonce.id,
          sessionToken: null,
          revokedAt: null,
        },
        data: {
          sessionToken,
          expiresAt: sessionExpiresAt,
        },
      });

      if (updated.count === 0) {
        return { success: false, error: "Nonce was already consumed. Please request a new one." };
      }

      return {
        success: true,
        sessionToken,
        address: normalizedAddress,
        expiresAt: sessionExpiresAt,
      };
    } catch {
      return { success: false, error: "Invalid wallet signature or address." };
    }
  }

  /**
   * Validate a session token from a Request (Authorization header or HTTP-only cookie) or raw token string.
   */
  static async validateSession(
    tokenOrRequest: string | Request | null | undefined
  ): Promise<{ valid: boolean; address?: string }> {
    if (!tokenOrRequest) return { valid: false };

    const rawToken =
      typeof tokenOrRequest === "string"
        ? tokenOrRequest.replace(/^Bearer\s+/i, "").trim()
        : extractSessionToken(tokenOrRequest);

    if (!rawToken) return { valid: false };

    const session = await prisma.walletSession.findUnique({
      where: { sessionToken: rawToken },
    });

    if (!session || session.revokedAt !== null || session.expiresAt <= new Date()) {
      return { valid: false };
    }

    return { valid: true, address: session.address };
  }

  /**
   * Revoke an active session (logout).
   */
  static async revokeSession(tokenOrRequest: string | Request | null | undefined): Promise<void> {
    if (!tokenOrRequest) return;
    const rawToken =
      typeof tokenOrRequest === "string"
        ? tokenOrRequest.replace(/^Bearer\s+/i, "").trim()
        : extractSessionToken(tokenOrRequest);

    if (!rawToken) return;

    await prisma.walletSession.updateMany({
      where: { sessionToken: rawToken, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
}
