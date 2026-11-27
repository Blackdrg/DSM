import { NextResponse } from "next/server";
import { BlockchainService } from "../../../lib/backend/blockchain.service";
import { checkRateLimit } from "../../../lib/backend/rate-limit";
import { getClientIp, isValidTxHash } from "../../../lib/backend/validation";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const ip = getClientIp(request);
  const rateCheck = checkRateLimit(`tx_${ip}`, 30, 60_000);
  if (!rateCheck.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
  }

  const { searchParams } = new URL(request.url);
  const txHash = searchParams.get("hash");

  if (!isValidTxHash(txHash)) {
    return NextResponse.json({ error: "Valid 32-byte transaction hash is required." }, { status: 400 });
  }

  const result = await BlockchainService.verifyTransaction(txHash.trim());
  return NextResponse.json({ txHash: txHash.trim(), ...result });
}
