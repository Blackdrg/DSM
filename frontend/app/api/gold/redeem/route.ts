import { NextResponse } from "next/server";
import { ethers } from "ethers";
import { prisma } from "../../../../lib/prisma";
import { WalletService } from "../../../../lib/backend/wallet.service";
import { safeErrorResponse } from "../../../../lib/backend/validation";
import { LoggerService } from "../../../../lib/backend/logger.service";
import {
  REDEMPTION_FEE_BPS,
  checkUserKycVerified,
  getOrCreateUserByAddress,
} from "../../../../lib/backend/gold.controller";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const session = await WalletService.validateSession(request);
    if (!session.valid || !session.address) {
      return NextResponse.json({ error: "Unauthorized: Wallet session required." }, { status: 401 });
    }

    const user = await getOrCreateUserByAddress(session.address);
    const kyc = await checkUserKycVerified(user.id);
    if (!kyc.verified) {
      return NextResponse.json(
        {
          error: kyc.providerConfigured
            ? "KYC verification required before redeeming DSMG."
            : "KYC provider is not configured; redemption is blocked (fail-closed).",
        },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { tokenAmount, requestedGrams } = body || {};
    const parsedGrams = Number(requestedGrams);
    if (!tokenAmount || !Number.isFinite(parsedGrams) || parsedGrams <= 0) {
      return NextResponse.json(
        { error: "Valid tokenAmount and positive requestedGrams are required." },
        { status: 400 }
      );
    }

    const [issuances, redemptions] = await Promise.all([
      prisma.dSMGIssuance.findMany({ where: { userId: user.id } }),
      prisma.dSMGRedemption.findMany({ where: { userId: user.id } }),
    ]);

    const issued = issuances.reduce((s, i) => s + i.amountGrams, 0);
    const redeemed = redemptions
      .filter((r) => r.status !== "Rejected" && r.status !== "Cancelled")
      .reduce((s, r) => s + r.requestedGrams, 0);

    if (issued - redeemed < parsedGrams) {
      return NextResponse.json(
        { error: "Insufficient DSMG balance for requested redemption." },
        { status: 400 }
      );
    }

    const redemption = await prisma.dSMGRedemption.create({
      data: {
        userId: user.id,
        tokenAmount: ethers.parseUnits(String(tokenAmount), 18),
        requestedGrams: parsedGrams,
        status: "Pending",
      },
    });

    await prisma.complianceEvent.create({
      data: {
        eventType: "RedemptionRequested",
        description: `Redemption request for ${parsedGrams}g (${REDEMPTION_FEE_BPS / 100}% fee schedule)`,
        userId: user.id,
      },
    });

    return NextResponse.json(
      {
        success: true,
        redemption: { ...redemption, tokenAmount: redemption.tokenAmount.toString() },
      },
      { status: 201 }
    );
  } catch (err) {
    LoggerService.error("Failed to create gold redemption", err);
    return safeErrorResponse("Failed to create gold redemption.", 500);
  }
}
