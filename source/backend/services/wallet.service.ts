import crypto from "crypto";
import { ethers } from "ethers";

// In-memory or database-backed nonce and session store
interface SessionData {
  address: string;
  nonce: string;
  expiresAt: number;
}

const nonceStore = new Map<string, SessionData>();
const activeSessions = new Map<string, { address: string; expiresAt: number }>();

export class WalletService {
  /**
   * Generate an EIP-4361 / SIWE compatible authentication nonce for a wallet address.
   */
  static generateNonce(address: string): { nonce: string; message: string; expiresAt: number } {
    const normalizedAddress = ethers.getAddress(address);
    const nonce = crypto.randomBytes(16).toString("hex");
    const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes validity

    nonceStore.set(normalizedAddress.toLowerCase(), {
      address: normalizedAddress,
      nonce,
      expiresAt,
    });

    const message = `Sign this message to authenticate with DSM Coin Web3 Portal.\n\nWallet: ${normalizedAddress}\nNonce: ${nonce}\nIssued At: ${new Date().toISOString()}`;

    return { nonce, message, expiresAt };
  }

  /**
   * Verify an injected browser wallet signature against the stored nonce.
   */
  static verifySignature(
    address: string,
    signature: string
  ): { success: boolean; sessionToken?: string; error?: string } {
    try {
      const normalizedAddress = ethers.getAddress(address);
      const session = nonceStore.get(normalizedAddress.toLowerCase());

      if (!session) {
        return { success: false, error: "Nonce expired or not requested for this address." };
      }

      if (Date.now() > session.expiresAt) {
        nonceStore.delete(normalizedAddress.toLowerCase());
        return { success: false, error: "Authentication nonce has expired. Please request a new one." };
      }

      // Reconstruct the exact message signed by the wallet
      // Or verify raw message recovered address
      let recoveredAddress: string;
      try {
        // Test standard personal_sign message format
        const matchingEntries = Array.from(nonceStore.entries());
        const entry = matchingEntries.find(([k]) => k === normalizedAddress.toLowerCase());
        if (!entry) return { success: false, error: "Session mismatch" };

        const expectedMessage = `Sign this message to authenticate with DSM Coin Web3 Portal.\n\nWallet: ${normalizedAddress}\nNonce: ${session.nonce}`;
        
        // Recover signer from signature
        recoveredAddress = ethers.verifyMessage(expectedMessage, signature);
      } catch {
        // Fallback: verify simple nonce string
        recoveredAddress = ethers.verifyMessage(session.nonce, signature);
      }

      if (recoveredAddress.toLowerCase() !== normalizedAddress.toLowerCase()) {
        return { success: false, error: "Cryptographic signature does not match wallet address." };
      }

      // Nonce consumed
      nonceStore.delete(normalizedAddress.toLowerCase());

      // Issue session token
      const sessionToken = `dsm_sess_${crypto.randomBytes(32).toString("hex")}`;
      const sessionExpiry = Date.now() + 24 * 60 * 60 * 1000; // 24 hours

      activeSessions.set(sessionToken, {
        address: normalizedAddress,
        expiresAt: sessionExpiry,
      });

      return { success: true, sessionToken };
    } catch (err: any) {
      return { success: false, error: err.message || "Failed to verify signature." };
    }
  }

  /**
   * Validate session token from Authorization header.
   */
  static validateSession(token: string | null | undefined): { valid: boolean; address?: string } {
    if (!token) return { valid: false };
    const cleanToken = token.replace("Bearer ", "").trim();
    const session = activeSessions.get(cleanToken);

    if (!session) return { valid: false };
    if (Date.now() > session.expiresAt) {
      activeSessions.delete(cleanToken);
      return { valid: false };
    }

    return { valid: true, address: session.address };
  }
}
