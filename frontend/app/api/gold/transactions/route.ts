import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { WalletService } from "../../../../lib/backend/wallet.service";
import { safeErrorResponse } from "../../../../lib/backend/validation";
import { LoggerService } from "../../../../lib/backend/logger.service";
import { getOrCreateUserByAddress } from "../../../../lib/backend/gold.controller";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const session = await WalletService.validateSession(request);
    if (!session.valid || !session.address) {
      return NextResponse.json({ error: "Unauthorized: Wallet session required." }, { status: 401 });
    }

    const user = await getOrCreateUserByAddress(session.address);
    const [issuances, redemptions, transfers] = await Promise.all([
      prisma.dSMGIssuance.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
      prisma.dSMGRedemption.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
      prisma.transaction.findMany({
        where: {
          OR: [{ fromAddress: user.address }, { toAddress: user.address }],
          method: { in: ["transfer", "issue", "redeem", "burn"] },
        },
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
    ]);

    return NextResponse.json({
      success: true,
      issuances: issuances.map((i) => ({
        ...i,
        tokenAmount: i.tokenAmount.toString(),
      })),
      redemptions: redemptions.map((r) => ({
        ...r,
        tokenAmount: r.tokenAmount.toString(),
      })),
      transfers,
    });
  } catch (err) {
    LoggerService.error("Failed to load gold transactions", err);
    return safeErrorResponse("Failed to load gold transactions.", 500);
  }
}
