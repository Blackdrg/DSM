import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { WalletService } from "../../../../lib/backend/wallet.service";
import { safeErrorResponse } from "../../../../lib/backend/validation";
import { LoggerService } from "../../../../lib/backend/logger.service";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const session = await WalletService.validateSession(request);
    if (!session.valid || !session.address) {
      return NextResponse.json({ error: "Unauthorized: Admin session required." }, { status: 401 });
    }

    const user = await prisma.user.findUnique({ where: { address: session.address } });
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden: Admin privileges required." }, { status: 403 });
    }

    const logs = await prisma.adminActivity.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    return NextResponse.json({ success: true, logs });
  } catch (err) {
    LoggerService.error("Failed to load admin audit logs", err);
    return safeErrorResponse("Failed to load audit logs.", 500);
  }
}
