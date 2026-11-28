import { NextRequest, NextResponse } from "next/server";
import { WalletService } from "../../../../lib/backend/wallet.service";
import { checkRateLimit } from "../../../../lib/backend/rate-limit";
import { getClientIp, normalizeAddress, safeErrorResponse } from "../../../../lib/backend/validation";
import { LoggerService } from "../../../../lib/backend/logger.service";

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const rateCheck = checkRateLimit(`nonce_${ip}`, 20, 60_000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: `Too many requests. Please retry in ${Math.ceil(rateCheck.resetMs / 1000)} seconds.` },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { address } = body || {};

    if (!address || typeof address !== "string") {
      return NextResponse.json({ error: "Valid wallet address is required." }, { status: 400 });
    }

    let normalized: string;
    try {
      normalized = normalizeAddress(address);
    } catch {
      return NextResponse.json({ error: "Invalid EVM wallet address format." }, { status: 400 });
    }

    const walletRateCheck = checkRateLimit(`nonce_wallet_${normalized}`, 10, 60_000);
    if (!walletRateCheck.allowed) {
      return NextResponse.json(
        { error: `Too many nonce requests for this wallet. Retry in ${Math.ceil(walletRateCheck.resetMs / 1000)}s.` },
        { status: 429 }
      );
    }

    const nonceData = await WalletService.generateNonce(normalized);
    return NextResponse.json({ success: true, ...nonceData });
  } catch (err) {
    LoggerService.error("Failed to generate auth nonce", err);
    return safeErrorResponse("Failed to generate authentication nonce.", 500);
  }
}
