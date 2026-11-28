import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { WalletService } from "../../../../lib/backend/wallet.service";
import { getClientIp, safeErrorResponse } from "../../../../lib/backend/validation";
import { LoggerService } from "../../../../lib/backend/logger.service";

export async function POST(request: NextRequest) {
  try {
    const session = await WalletService.validateSession(request);
    if (!session.valid || !session.address) {
      return NextResponse.json({ error: "Unauthorized: Admin session required." }, { status: 401 });
    }

    const user = await prisma.user.findUnique({ where: { address: session.address } });
    if (!user || user.role !== "admin") {
      LoggerService.warn("Non-admin attempted admin campaign creation", { address: session.address });
      return NextResponse.json({ error: "Forbidden: Admin privileges required." }, { status: 403 });
    }

    const body = await request.json();
    const { title, description, rewardPerClaim, totalPool, maxClaims, durationDays } = body || {};

    if (
      typeof title !== "string" ||
      title.trim().length < 3 ||
      title.trim().length > 120 ||
      typeof description !== "string" ||
      description.trim().length < 5
    ) {
      return NextResponse.json({ error: "Valid title and description are required." }, { status: 400 });
    }

    const maxClaimsNum = Number(maxClaims);
    const durationNum = Number(durationDays);
    if (!Number.isInteger(maxClaimsNum) || maxClaimsNum <= 0 || !Number.isFinite(durationNum) || durationNum <= 0) {
      return NextResponse.json({ error: "maxClaims and durationDays must be positive numbers." }, { status: 400 });
    }

    const lastCampaign = await prisma.rewardCampaign.findFirst({ orderBy: { campaignId: "desc" } });
    const nextCampaignId = (lastCampaign?.campaignId ?? 0) + 1;

    const campaign = await prisma.rewardCampaign.create({
      data: {
        campaignId: nextCampaignId,
        title: title.trim(),
        description: description.trim(),
        rewardPerClaim: String(rewardPerClaim),
        totalPool: String(totalPool),
        maxClaims: maxClaimsNum,
        active: true,
        deadline: new Date(Date.now() + durationNum * 86400 * 1000),
      },
    });

    await prisma.adminActivity.create({
      data: {
        adminAddress: session.address,
        action: "CreateCampaign",
        detailsJson: JSON.stringify({ campaignId: nextCampaignId, title: title.trim() }),
        ipAddress: getClientIp(request),
      },
    });

    return NextResponse.json({ success: true, campaign });
  } catch (err) {
    LoggerService.error("Failed to create admin campaign", err);
    return safeErrorResponse("Failed to create reward campaign.", 500);
  }
}
