import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { WalletService } from "../../../../lib/backend/wallet.service";
import { BlockchainService } from "../../../../lib/backend/blockchain.service";
import { safeErrorResponse } from "../../../../lib/backend/validation";
import { LoggerService } from "../../../../lib/backend/logger.service";
import { DSM_CONTRACT_ADDRESS } from "../../../../config/network";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const session = await WalletService.validateSession(request);
    if (!session.valid || !session.address) {
      return NextResponse.json({ error: "Unauthorized: Invalid or expired session." }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { address: session.address },
      include: {
        _count: {
          select: {
            proposals: true,
            votes: true,
            claims: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User profile not found." }, { status: 404 });
    }

    const tokenBalance = await BlockchainService.getTokenBalance(DSM_CONTRACT_ADDRESS, user.address);

    return NextResponse.json({
      success: true,
      profile: {
        address: user.address,
        displayName: user.displayName || user.address.slice(0, 8),
        role: user.role,
        tokenBalance: `${tokenBalance} DSM`,
        stats: {
          proposalsCount: user._count.proposals,
          votesCount: user._count.votes,
          claimsCount: user._count.claims,
        },
        memberSince: user.createdAt,
      },
    });
  } catch (err) {
    LoggerService.error("Failed to load user profile", err);
    return safeErrorResponse("Failed to load profile.", 500);
  }
}

export async function PUT(request: Request) {
  try {
    const session = await WalletService.validateSession(request);
    if (!session.valid || !session.address) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { displayName } = body || {};

    let sanitizedName: string | null = null;
    if (displayName !== null && displayName !== undefined && displayName !== "") {
      if (typeof displayName !== "string") {
        return NextResponse.json({ error: "displayName must be a string." }, { status: 400 });
      }
      sanitizedName = displayName.replace(/[<>]/g, "").trim().slice(0, 32) || null;
    }

    const updated = await prisma.user.update({
      where: { address: session.address },
      data: { displayName: sanitizedName },
    });

    return NextResponse.json({ success: true, displayName: updated.displayName });
  } catch (err) {
    LoggerService.error("Failed to update user profile", err);
    return safeErrorResponse("Failed to update profile.", 500);
  }
}
