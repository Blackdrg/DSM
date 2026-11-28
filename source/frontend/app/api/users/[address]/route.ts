import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { normalizeAddress, safeErrorResponse } from "../../../../lib/backend/validation";
import { LoggerService } from "../../../../lib/backend/logger.service";

export const dynamic = "force-dynamic";

/**
 * GET /api/users/[address]
 * Public profile lookup by wallet address. Returns public stats only (no sensitive data).
 */
export async function GET(request: NextRequest, context: { params: Promise<{ address: string }> }) {
  const { address } = await context.params;
  try {
    let normalizedAddress: string;
    try {
      normalizedAddress = normalizeAddress(address);
    } catch {
      return NextResponse.json({ error: "Invalid wallet address format." }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { address: normalizedAddress },
      include: {
        _count: {
          select: { proposals: true, votes: true, claims: true },
        },
      },
    });

    if (!user) {
      return NextResponse.json({
        success: true,
        profile: {
          address: normalizedAddress,
          displayName: null,
          memberSince: null,
          stats: { proposalsCount: 0, votesCount: 0, claimsCount: 0 },
        },
      });
    }

    return NextResponse.json({
      success: true,
      profile: {
        address: user.address,
        displayName: user.displayName || null,
        memberSince: user.createdAt,
        stats: {
          proposalsCount: user._count.proposals,
          votesCount: user._count.votes,
          claimsCount: user._count.claims,
        },
      },
    });
  } catch (err) {
    LoggerService.error("Failed to load public profile", err);
    return safeErrorResponse("Failed to load profile.", 500);
  }
}
