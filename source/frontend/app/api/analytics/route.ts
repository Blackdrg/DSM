import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    // Real aggregations from DB
    const [
      totalProposals,
      activeProposals,
      passedProposals,
      totalCampaigns,
      activeCampaigns,
      totalClaimedCount,
    ] = await Promise.all([
      prisma.proposal.count(),
      prisma.proposal.count({ where: { status: "Active" } }),
      prisma.proposal.count({ where: { status: "Passed" } }),
      prisma.rewardCampaign.count(),
      prisma.rewardCampaign.count({ where: { active: true } }),
      prisma.rewardClaim.count({ where: { status: "Confirmed" } }),
    ]);

    const analytics = {
      token: {
        name: "DSM Coin",
        symbol: "DSM",
        chain: "BNB Smart Chain (BSC)",
        decimals: 18,
        totalSupply: "1,000,000,000",
        circulatingEstimate: "450,000,000",
        lockedEstimate: "350,000,000",
        burnedTotal: "0",
        transferTax: "0%",
      },
      treasury: {
        totalAllocation: "100,000,000 DSM",
        timelockedAmount: "100,000,000 DSM",
        multisigThreshold: "3-of-5 Hardware Key Safe",
      },
      governance: {
        totalProposals,
        activeProposals,
        passedProposals,
        defeatedProposals: totalProposals - activeProposals - passedProposals,
        quorumRequirement: "5,000,000 DSM",
        proposalThreshold: "100,000 DSM",
      },
      rewards: {
        totalPool: "150,000,000 DSM",
        totalCampaigns,
        activeCampaigns,
        confirmedClaims: totalClaimedCount,
      },
      updatedAt: new Date().toISOString(),
    };

    return NextResponse.json({ success: true, analytics });
  } catch (err: any) {
    // Fallback to static data if DB is unreachable
    return NextResponse.json({
      success: true,
      analytics: {
        token: { name: "DSM Coin", symbol: "DSM", chain: "BNB Smart Chain (BSC)", decimals: 18, totalSupply: "1,000,000,000", transferTax: "0%" },
        governance: { totalProposals: 0, activeProposals: 0, passedProposals: 0 },
        rewards: { totalPool: "150,000,000 DSM", activeCampaigns: 0 },
        updatedAt: new Date().toISOString(),
        _fallback: true,
      },
    });
  }
}
