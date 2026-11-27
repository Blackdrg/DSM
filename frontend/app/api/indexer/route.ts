import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { WalletService } from "../../../lib/backend/wallet.service";
import { IndexerService } from "../../../lib/backend/indexer.service";
import { safeErrorResponse } from "../../../lib/backend/validation";
import { TARGET_CHAIN_ID } from "../../../config/network";

export const dynamic = "force-dynamic";

/**
 * GET /api/indexer
 * Inspect current blockchain indexer checkpoints and sync progress.
 */
export async function GET() {
  try {
    const checkpoints = await prisma.syncCheckpoint.findMany({
      where: { chainId: TARGET_CHAIN_ID },
    });

    const totalEvents = await prisma.contractEvent.count({
      where: { chainId: TARGET_CHAIN_ID },
    });

    return NextResponse.json({
      success: true,
      chainId: TARGET_CHAIN_ID,
      totalIndexedEvents: totalEvents,
      checkpoints,
    });
  } catch (err) {
    return safeErrorResponse("Failed to read indexer status.", 500);
  }
}

/**
 * POST /api/indexer
 * Trigger an authorized synchronization batch (admin only).
 */
export async function POST(request: Request) {
  try {
    const session = await WalletService.validateSession(request);
    if (!session.valid || !session.address) {
      return NextResponse.json({ error: "Unauthorized: Admin session required." }, { status: 401 });
    }

    const user = await prisma.user.findUnique({ where: { address: session.address } });
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden: Admin privileges required." }, { status: 403 });
    }

    const result = await IndexerService.sync();
    return NextResponse.json({ success: true, ...result });
  } catch (err: any) {
    return safeErrorResponse(err.message || "Manual indexer sync failed.", 500);
  }
}
