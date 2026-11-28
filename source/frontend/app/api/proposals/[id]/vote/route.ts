import { NextRequest, NextResponse } from "next/server";
import { ethers } from "ethers";
import { prisma } from "../../../../../lib/prisma";
import { WalletService } from "../../../../../lib/backend/wallet.service";
import { BlockchainService } from "../../../../../lib/backend/blockchain.service";
import { checkRateLimit } from "../../../../../lib/backend/rate-limit";
import { isValidTxHash, safeErrorResponse } from "../../../../../lib/backend/validation";
import { LoggerService } from "../../../../../lib/backend/logger.service";
import { DSM_CONTRACT_ADDRESS } from "../../../../../config/network";

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  try {
    const session = await WalletService.validateSession(request);
    if (!session.valid || !session.address) {
      return NextResponse.json({ error: "Wallet authentication required." }, { status: 401 });
    }

    const voterAddress = session.address;
    const rateCheck = checkRateLimit(`vote_${voterAddress}`, 20, 60_000);
    if (!rateCheck.allowed) {
      return NextResponse.json({ error: "Too many vote requests. Please wait." }, { status: 429 });
    }

    const body = await request.json();
    const { choice, signature, txHash } = body || {};

    if (!["For", "Against", "Abstain"].includes(choice)) {
      return NextResponse.json({ error: "Invalid voting choice. Must be For, Against, or Abstain." }, { status: 400 });
    }

    if (txHash !== undefined && txHash !== null && !isValidTxHash(txHash)) {
      return NextResponse.json({ error: "Invalid transaction hash format." }, { status: 400 });
    }

    const proposal = await prisma.proposal.findUnique({
      where: { proposalId: id },
    });

    if (!proposal) {
      return NextResponse.json({ error: "Proposal not found." }, { status: 404 });
    }

    if (new Date() > proposal.deadline || proposal.status !== "Active") {
      return NextResponse.json({ error: "Voting period has ended for this proposal." }, { status: 400 });
    }

    const existingVote = await prisma.vote.findUnique({
      where: {
        proposalId_voterAddress: {
          proposalId: proposal.proposalId,
          voterAddress,
        },
      },
    });

    if (existingVote) {
      return NextResponse.json({ error: "Wallet has already voted on this proposal." }, { status: 400 });
    }

    // Query real on-chain DSM token balance (no synthetic fallback weight)
    const rawBal = await BlockchainService.getTokenBalance(DSM_CONTRACT_ADDRESS, voterAddress);
    const weightWei = ethers.parseUnits(rawBal, 18);
    if (weightWei <= BigInt(0)) {
      return NextResponse.json(
        { error: "Insufficient DSM balance. You must hold DSM tokens to vote." },
        { status: 403 }
      );
    }

    await prisma.user.upsert({
      where: { address: voterAddress },
      update: {},
      create: { address: voterAddress },
    });

    const vote = await prisma.$transaction(async (tx) => {
      const createdVote = await tx.vote.create({
        data: {
          proposalId: proposal.proposalId,
          voterAddress,
          choice,
          weight: weightWei.toString(),
          signature: typeof signature === "string" ? signature.slice(0, 256) : null,
          txHash: txHash ? txHash.trim() : null,
        },
      });

      const currentFor = BigInt(proposal.votesFor);
      const currentAgainst = BigInt(proposal.votesAgainst);

      await tx.proposal.update({
        where: { proposalId: proposal.proposalId },
        data: {
          votesFor: choice === "For" ? (currentFor + weightWei).toString() : currentFor.toString(),
          votesAgainst: choice === "Against" ? (currentAgainst + weightWei).toString() : currentAgainst.toString(),
        },
      });

      return createdVote;
    });

    return NextResponse.json({ success: true, vote });
  } catch (err) {
    LoggerService.error("Failed to record vote", err);
    return safeErrorResponse("Failed to record vote.", 500);
  }
}
