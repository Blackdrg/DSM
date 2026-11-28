import { NextResponse } from "next/server";
import { prisma } from "../../../../../lib/prisma";
import { WalletService } from "../../../../../lib/backend/wallet.service";
import { safeErrorResponse } from "../../../../../lib/backend/validation";
import { LoggerService } from "../../../../../lib/backend/logger.service";
import { computeReserveSummary } from "../../../../../lib/backend/gold.controller";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const session = await WalletService.validateSession(request);
    if (!session.valid || !session.address) {
      return NextResponse.json({ error: "Unauthorized: Admin session required." }, { status: 401 });
    }

    const user = await prisma.user.findUnique({ where: { address: session.address } });
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden: Admin privileges required." }, { status: 403 });
    }

    const [summary, reserves, bars, issuances, redemptions, complianceEvents, adminLogs] =
      await Promise.all([
        computeReserveSummary(),
        prisma.goldReserve.findMany({
          include: { attestations: { orderBy: { verifiedAt: "desc" } } },
          orderBy: { createdAt: "desc" },
        }),
        prisma.goldBar.findMany({ orderBy: { acquiredAt: "desc" } }),
        prisma.dSMGIssuance.findMany({
          include: { user: { select: { address: true } } },
          orderBy: { createdAt: "desc" },
          take: 30,
        }),
        prisma.dSMGRedemption.findMany({
          include: { user: { select: { address: true } } },
          orderBy: { createdAt: "desc" },
          take: 30,
        }),
        prisma.complianceEvent.findMany({ orderBy: { createdAt: "desc" }, take: 30 }),
        prisma.adminActivity.findMany({ orderBy: { createdAt: "desc" }, take: 30 }),
      ]);

    return NextResponse.json({
      success: true,
      summary,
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
      issuances: issuances.map((i) => ({ ...i, tokenAmount: i.tokenAmount.toString() })),
      redemptions: redemptions.map((r) => ({ ...r, tokenAmount: r.tokenAmount.toString() })),
      complianceEvents,
      adminLogs,
    });
  } catch (err) {
    LoggerService.error("Failed to load admin gold reserves", err);
    return safeErrorResponse("Failed to load admin gold reserves.", 500);
  }
}
