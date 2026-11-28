import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { WalletService } from "../../../../lib/backend/wallet.service";
import { safeErrorResponse } from "../../../../lib/backend/validation";
import { LoggerService } from "../../../../lib/backend/logger.service";
import {
  computeReserveSummary,
  getOnChainReserveStats,
} from "../../../../lib/backend/gold.controller";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const session = await WalletService.validateSession(request);
    if (!session.valid || !session.address) {
      return NextResponse.json({ error: "Unauthorized: Wallet session required." }, { status: 401 });
    }

    const [summary, reserves, bars, reconciliations, onChain] = await Promise.all([
      computeReserveSummary(),
      prisma.goldReserve.findMany({
        include: { attestations: { orderBy: { verifiedAt: "desc" } } },
        orderBy: { createdAt: "desc" },
      }),
      prisma.goldBar.findMany({ orderBy: { acquiredAt: "desc" } }),
      prisma.reserveReconciliation.findMany({
        orderBy: { reconciliationDate: "desc" },
        take: 20,
      }),
      getOnChainReserveStats(),
    ]);

    return NextResponse.json({
      success: true,
      summary,
      onChain,
      reserves: reserves.map((r) => ({
        ...r,
        attestations: r.attestations.map((a) => ({
          id: a.id,
          reserveId: a.reserveId,
          auditor: a.auditor,
          reportUrl: a.reportUrl,
          verifiedAt: a.verifiedAt.toISOString(),
          hasSignature: Boolean(a.signature),
        })),
      })),
      bars,
      reconciliations,
    });
  } catch (err) {
    LoggerService.error("Failed to load gold reserves", err);
    return safeErrorResponse("Failed to load gold reserves.", 500);
  }
}
