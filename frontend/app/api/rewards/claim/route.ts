import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { WalletService } from "../../../../lib/backend/wallet.service";
import { BlockchainService } from "../../../../lib/backend/blockchain.service";
import { checkRateLimit } from "../../../../lib/backend/rate-limit";
import { isValidTxHash, safeErrorResponse } from "../../../../lib/backend/validation";
import { LoggerService } from "../../../../lib/backend/logger.service";

export async function POST(request: Request) {
  try {
    const session = await WalletService.validateSession(request);
    if (!session.valid || !session.address) {
      return NextResponse.json({ error: "Wallet authentication required." }, { status: 401 });
    }

    const recipient = session.address;
    const rateCheck = checkRateLimit(`claim_${recipient}`, 10, 60_000);
    if (!rateCheck.allowed) {
      return NextResponse.json({ error: "Too many claim requests. Please wait." }, { status: 429 });
    }

    const body = await request.json();
    const { campaignId, txHash } = body || {};
    const campIdNum = Number(campaignId);

    if (!Number.isInteger(campIdNum) || campIdNum <= 0) {
      return NextResponse.json({ error: "Valid campaignId is required." }, { status: 400 });
    }

    if (txHash !== undefined && txHash !== null && !isValidTxHash(txHash)) {
      return NextResponse.json({ error: "Invalid transaction hash format." }, { status: 400 });
    }

    const campaign = await prisma.rewardCampaign.findUnique({
      where: { campaignId: campIdNum },
    });

    if (!campaign) {
      return NextResponse.json({ error: "Reward campaign not found." }, { status: 404 });
    }

    if (!campaign.active || new Date() > campaign.deadline) {
      return NextResponse.json({ error: "Campaign is inactive or has expired." }, { status: 400 });
    }

    if (campaign.claimedCount >= campaign.maxClaims) {
      return NextResponse.json({ error: "Campaign rewards have been fully claimed." }, { status: 400 });
    }

    await prisma.user.upsert({
      where: { address: recipient },
      update: {},
      create: { address: recipient },
    });

    const existing = await prisma.rewardClaim.findUnique({
      where: {
        campaignId_recipientAddress: {
          campaignId: campIdNum,
          recipientAddress: recipient,
        },
      },
    });

    if (existing) {
      return NextResponse.json({ error: "Address has already claimed reward for this campaign." }, { status: 400 });
    }

    // Never trust client-supplied txHash as confirmed without on-chain verification
    let verifiedStatus: "Pending" | "Confirmed" | "Failed" = "Pending";
    if (txHash) {
      const txCheck = await BlockchainService.verifyTransaction(txHash.trim());
      if (txCheck.status === "Reverted") {
        return NextResponse.json({ error: "Submitted claim transaction reverted on-chain." }, { status: 400 });
      }
      if (txCheck.finalized && txCheck.from === recipient) {
        verifiedStatus = "Confirmed";
      }
    }

    const claim = await prisma.$transaction(async (tx) => {
      const created = await tx.rewardClaim.create({
        data: {
          campaignId: campIdNum,
          recipientAddress: recipient,
          amount: campaign.rewardPerClaim,
          txHash: txHash ? txHash.trim() : null,
          status: verifiedStatus,
        },
      });

      await tx.rewardCampaign.update({
        where: { campaignId: campIdNum },
        data: { claimedCount: { increment: 1 } },
      });

      return created;
    });

    return NextResponse.json({ success: true, claim });
  } catch (err) {
    LoggerService.error("Failed to process reward claim", err);
    return safeErrorResponse("Failed to process reward claim.", 500);
  }
}
