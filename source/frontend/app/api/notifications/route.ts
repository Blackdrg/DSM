import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { WalletService } from "../../../lib/backend/wallet.service";
import { checkRateLimit } from "../../../lib/backend/rate-limit";
import { safeErrorResponse } from "../../../lib/backend/validation";
import { LoggerService } from "../../../lib/backend/logger.service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const session = await WalletService.validateSession(request);
    if (!session.valid || !session.address) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const notifications = await prisma.notification.findMany({
      where: { userAddress: session.address },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return NextResponse.json({ success: true, notifications });
  } catch (err) {
    LoggerService.error("Failed to load notifications", err);
    return safeErrorResponse("Failed to load notifications.", 500);
  }
}

export async function POST(request: Request) {
  try {
    const session = await WalletService.validateSession(request);
    if (!session.valid || !session.address) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rateCheck = checkRateLimit(`notif_${session.address}`, 30, 60_000);
    if (!rateCheck.allowed) {
      return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
    }

    const body = await request.json();
    const { notificationId } = body || {};

    if (notificationId && typeof notificationId === "string") {
      await prisma.notification.updateMany({
        where: { id: notificationId, userAddress: session.address },
        data: { read: true },
      });
    } else {
      await prisma.notification.updateMany({
        where: { userAddress: session.address },
        data: { read: true },
      });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    LoggerService.error("Failed to update notifications", err);
    return safeErrorResponse("Failed to update notifications.", 500);
  }
}
