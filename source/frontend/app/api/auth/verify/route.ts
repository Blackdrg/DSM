import { NextResponse } from "next/server";
import { WalletService } from "../../../../lib/backend/wallet.service";
import { checkRateLimit } from "../../../../lib/backend/rate-limit";
import {
  getClientIp,
  normalizeAddress,
  safeErrorResponse,
  SESSION_COOKIE_NAME,
} from "../../../../lib/backend/validation";
import { LoggerService } from "../../../../lib/backend/logger.service";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rateCheck = checkRateLimit(`verify_${ip}`, 20, 60_000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: `Too many verification attempts. Retry in ${Math.ceil(rateCheck.resetMs / 1000)}s.` },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { address, signature } = body || {};

    if (!address || typeof address !== "string" || !signature || typeof signature !== "string") {
      return NextResponse.json({ error: "Address and signature are required." }, { status: 400 });
    }

    let normalized: string;
    try {
      normalized = normalizeAddress(address);
    } catch {
      return NextResponse.json({ error: "Invalid wallet address format." }, { status: 400 });
    }

    const result = await WalletService.verifySignature(normalized, signature);
    if (!result.success || !result.sessionToken) {
      LoggerService.warn("Failed wallet signature verification", { ip, address: normalized });
      return NextResponse.json({ error: result.error || "Signature verification failed." }, { status: 401 });
    }

    const response = NextResponse.json({
      success: true,
      sessionToken: result.sessionToken,
      address: result.address,
      expiresAt: result.expiresAt,
    });

    response.cookies.set({
      name: SESSION_COOKIE_NAME,
      value: result.sessionToken,
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      expires: result.expiresAt,
    });

    return response;
  } catch (err) {
    LoggerService.error("Failed to verify signature", err);
    return safeErrorResponse("Authentication verification failed.", 500);
  }
}
