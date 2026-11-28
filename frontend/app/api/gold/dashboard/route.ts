import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { WalletService } from "../../../../lib/backend/wallet.service";
import { safeErrorResponse } from "../../../../lib/backend/validation";
import { LoggerService } from "../../../../lib/backend/logger.service";
import {
  REFERENCE_GOLD_PRICE_USD_PER_GRAM,
  checkUserKycVerified,
  computeReserveSummary,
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
    const [issuances, redemptions, kyc, reserveSummary] = await Promise.all([
      prisma.dSMGIssuance.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        take: 10,
      }),
      prisma.dSMGRedemption.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        take: 10,
      }),
      checkUserKycVerified(user.id),
      computeReserveSummary(),
    ]);

    const totalIssuedGrams = issuances.reduce((acc, item) => acc + item.amountGrams, 0);
    const totalRedeemedGrams = redemptions
      .filter((r) => r.status !== "Rejected" && r.status !== "Cancelled")
      .reduce((acc, item) => acc + item.requestedGrams, 0);

    const balanceGrams = Math.max(0, totalIssuedGrams - totalRedeemedGrams);
    const dsmgBalance = balanceGrams; // 1 DSMG = 1g fine gold peg

    const recentTransactions = [
      ...issuances.map((i) => ({
        id: `iss-${i.id}`,
        type: "Issuance",
        amountGrams: i.amountGrams,
        tokenAmount: i.tokenAmount.toString(),
        txHash: i.issuerTxHash,
        status: "Confirmed",
        createdAt: i.createdAt.toISOString(),
      })),
      ...redemptions.map((r) => ({
        id: `red-${r.id}`,
        type: "Redemption",
        amountGrams: r.requestedGrams,
        tokenAmount: r.tokenAmount.toString(),
        txHash: r.processedTxHash,
        status: r.status,
        createdAt: r.createdAt.toISOString(),
      })),
    ]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 8);

    return NextResponse.json({
      success: true,
      account: {
        address: user.address,
        role: user.role,
        kycStatus: kyc.status,
        kycVerified: kyc.verified,
        kycProviderConfigured: kyc.providerConfigured,
      },
      balances: {
        dsmg: dsmgBalance,
        goldGrams: balanceGrams,
        estimatedUsdValue: Number((balanceGrams * REFERENCE_GOLD_PRICE_USD_PER_GRAM).toFixed(2)),
      },
      referencePrice: {
        usdPerGram: REFERENCE_GOLD_PRICE_USD_PER_GRAM,
        currency: "USD",
        unit: "gram",
        illustrative: true,
      },
      reserveSummary,
      recentTransactions,
    });
  } catch (err) {
    LoggerService.error("Failed to load gold dashboard", err);
    return safeErrorResponse("Failed to load gold dashboard.", 500);
  }
}
