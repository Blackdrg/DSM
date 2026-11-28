import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { WalletService } from "../../../lib/backend/wallet.service";
import { checkRateLimit } from "../../../lib/backend/rate-limit";
import { safeErrorResponse } from "../../../lib/backend/validation";
import { LoggerService } from "../../../lib/backend/logger.service";

export const dynamic = "force-dynamic";

const ALLOWED_CATEGORIES = new Set(["Ecosystem", "Treasury", "Marketing", "Technical"]);

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const status = searchParams.get("status");
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") || 20)));
    const skip = (page - 1) * limit;

    const where: Record<string, string> = {};
    if (category && category !== "All" && ALLOWED_CATEGORIES.has(category)) {
      where.category = category;
    }
    if (status && status !== "All") {
      where.status = status;
    }

    const [proposals, total] = await Promise.all([
      prisma.proposal.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
        include: {
          _count: {
            select: { votes: true },
          },
        },
      }),
      prisma.proposal.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      proposals,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    LoggerService.error("Failed to load proposals", err);
    return safeErrorResponse("Failed to load proposals.", 500);
  }
}

export async function POST(request: Request) {
  try {
    const session = await WalletService.validateSession(request);
    if (!session.valid || !session.address) {
      return NextResponse.json({ error: "Wallet authentication required." }, { status: 401 });
    }

    const rateCheck = checkRateLimit(`proposal_create_${session.address}`, 5, 60_000);
    if (!rateCheck.allowed) {
      return NextResponse.json({ error: "Too many proposals submitted. Please wait." }, { status: 429 });
    }

    const body = await request.json();
    const { title, description, category } = body || {};

    if (
      typeof title !== "string" ||
      title.trim().length < 5 ||
      title.trim().length > 200 ||
      typeof description !== "string" ||
      description.trim().length < 10 ||
      description.trim().length > 5000
    ) {
      return NextResponse.json(
        { error: "Title (5-200 chars) and description (10-5000 chars) are required." },
        { status: 400 }
      );
    }

    const validCategory = typeof category === "string" && ALLOWED_CATEGORIES.has(category) ? category : "Ecosystem";

    await prisma.user.upsert({
      where: { address: session.address },
      update: {},
      create: { address: session.address },
    });

    const count = await prisma.proposal.count();
    const proposalId = `DSM-P-${String(count + 1).padStart(3, "0")}`;

    const newProposal = await prisma.proposal.create({
      data: {
        proposalId,
        title: title.trim(),
        description: description.trim(),
        category: validCategory,
        author: session.address,
        status: "Active",
        votesFor: "0",
        votesAgainst: "0",
        quorumNeeded: "5000000000000000000000000", // 5M DSM (18 decimals)
        deadline: new Date(Date.now() + 14 * 86400 * 1000),
      },
    });

    return NextResponse.json({ success: true, proposal: newProposal });
  } catch (err) {
    LoggerService.error("Failed to create proposal", err);
    return safeErrorResponse("Failed to create proposal.", 500);
  }
}
