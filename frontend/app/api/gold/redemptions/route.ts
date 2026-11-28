import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { WalletService } from "../../../../lib/backend/wallet.service";
import { safeErrorResponse } from "../../../../lib/backend/validation";
import { LoggerService } from "../../../../lib/backend/logger.service";
import {
  REDEMPTION_FEE_BPS,
  getOrCreateUserByAddress,
} from "../../../../lib/backend/gold.controller";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const session = await WalletService.validateSession(request);
    if (!session.valid || !session.address) {
      return NextResponse.json({ error: "Unauthorized: Wallet session required." }, { status: 401 });
    }

    const user = await getOrCreateUserByAddress(session.address);
    const redemptions = await prisma.dSMGRedemption.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return NextResponse.json({
      success: true,
      feeBps: REDEMPTION_FEE_BPS,
      redemptions: redemptions.map((r) => ({
        ...r,
        tokenAmount: r.tokenAmount.toString(),
      })),
    });
  } catch (err) {
    LoggerService.error("Failed to load gold redemptions", err);
    return safeErrorResponse("Failed to load gold redemptions.", 500);
  }
}
