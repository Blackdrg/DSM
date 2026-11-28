import { ethers } from "ethers";
import { NextResponse } from "next/server";

export const SESSION_COOKIE_NAME = "dsm_session";

/**
 * Validate and normalize an EVM wallet address to lowercase.
 * Throws if invalid.
 */
export function normalizeAddress(address: string): string {
  if (!address || typeof address !== "string") {
    throw new Error("Wallet address is required.");
  }
  return ethers.getAddress(address.trim()).toLowerCase();
}

/**
 * Validate a 32-byte transaction hash.
 */
export function isValidTxHash(txHash: unknown): txHash is string {
  return typeof txHash === "string" && /^0x[0-9a-fA-F]{64}$/.test(txHash.trim());
}

/**
 * Extract session token from Authorization Bearer header or HTTP-only cookie.
 */
export function extractSessionToken(request: Request): string | null {
  const authHeader = request.headers.get("authorization");
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice(7).trim();
    if (token) return token;
  }

  const cookieHeader = request.headers.get("cookie");
  if (cookieHeader) {
    const cookies = cookieHeader.split(";");
    for (const cookie of cookies) {
      const [name, ...rest] = cookie.trim().split("=");
      if (name === SESSION_COOKIE_NAME) {
        return decodeURIComponent(rest.join("="));
      }
    }
  }

  return null;
}

/**
 * Extract client IP for rate limiting.
 */
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return request.headers.get("x-real-ip") || "127.0.0.1";
}

/**
 * Return a safe public JSON error response without exposing stack traces or internal DB details.
 */
export function safeErrorResponse(publicMessage: string, status: number = 500) {
  return NextResponse.json({ error: publicMessage }, { status });
}
