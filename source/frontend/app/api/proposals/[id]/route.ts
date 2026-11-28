import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  try {
    const proposal = await prisma.proposal.findUnique({
      where: { proposalId: id },
      include: {
        votes: {
          take: 50,
          orderBy: { createdAt: "desc" },
          select: {
            voterAddress: true,
            choice: true,
            weight: true,
            createdAt: true,
            txHash: true,
          },
        },
      },
    });

    if (!proposal) {
      return NextResponse.json({ error: "Proposal not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, proposal });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Internal error" }, { status: 500 });
  }
}
