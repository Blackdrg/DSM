import { NextResponse } from "next/server";
import { ethers } from "ethers";
import { prisma } from "../../../../lib/prisma";
import { WalletService } from "../../../../lib/backend/wallet.service";
import { safeErrorResponse } from "../../../../lib/backend/validation";
import { LoggerService } from "../../../../lib/backend/logger.service";
import { GoldService } from "../../../../../backend/services/gold.service";
import {
  checkUserKycVerified,
  computeReserveSummary,
  getOrCreateUserByAddress,
} from "../../../../lib/backend/gold.controller";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const session = await WalletService.validateSession(request);
    if (!session.valid || !session.address) {
      return NextResponse.json({ error: "Unauthorized: Admin session required." }, { status: 401 });
    }

    const actor = await prisma.user.findUnique({ where: { address: session.address } });
    if (!actor || actor.role !== "admin") {
      return NextResponse.json({ error: "Forbidden: Admin or Issuer privileges required." }, { status: 403 });
    }

    const body = await request.json();
    const { to, grams, reserveId, tokenAmount } = body || {};
    if (!to || !grams || !tokenAmount) {
      return NextResponse.json({ error: "Missing required fields: to, grams, tokenAmount." }, { status: 400 });
    }

    if (!ethers.isAddress(to)) {
      return NextResponse.json({ error: "Invalid recipient wallet address." }, { status: 400 });
    }

    const parsedGrams = Number(grams);
    if (!Number.isFinite(parsedGrams) || parsedGrams <= 0) {
      return NextResponse.json({ error: "Grams must be a positive number." }, { status: 400 });
    }

    const recipient = await getOrCreateUserByAddress(to);
    const kyc = await checkUserKycVerified(recipient.id);
    if (!kyc.verified) {
      return NextResponse.json(
        {
          error: kyc.providerConfigured
            ? "Recipient KYC is not verified."
            : "KYC provider is not configured; issuance is blocked (fail-closed).",
        },
        { status: 403 }
      );
    }

    const reserveSummary = await computeReserveSummary();
    const availableGrams = reserveSummary.totalVerifiedGrams - reserveSummary.outstandingTokenGrams;
    if (availableGrams < parsedGrams) {
      return NextResponse.json(
        { error: `Insufficient verified gold reserve. Available: ${availableGrams}g.` },
        { status: 400 }
      );
    }

    let txHash: string | null = null;
    if (
      process.env.DSM_G_TOKEN_ADDRESS &&
      process.env.DSM_G_ISSUER_ADDRESS &&
      process.env.DSM_G_RESERVE_ADDRESS
    ) {
      const signer = GoldService.getSigner();
      const token = new ethers.Contract(process.env.DSM_G_TOKEN_ADDRESS, ["function mint(address,uint256)"], signer);
      const issuer = new ethers.Contract(
        process.env.DSM_G_ISSUER_ADDRESS,
        ["function issue(address,uint256,uint256,uint256)", "function totalMintedGrams() view returns (uint256)"],
        signer
      );
      const reserve = new ethers.Contract(
        process.env.DSM_G_RESERVE_ADDRESS,
        ["function totalVerifiedReserveGrams() view returns (uint256)"],
        signer
      );

      const onChainResult = await GoldService.issue(
        recipient.address,
        parsedGrams,
        Number(reserveId || 1),
        ethers.parseUnits(String(tokenAmount), 18),
        issuer,
        token,
        reserve
      );
      if (!onChainResult.success) {
        return NextResponse.json({ error: onChainResult.error }, { status: 400 });
      }
      txHash = onChainResult.txHash || null;
    }

    const tokenAmountBigInt = ethers.parseUnits(String(tokenAmount), 18);
    const issuance = await prisma.dSMGIssuance.create({
      data: {
        userId: recipient.id,
        amountGrams: parsedGrams,
        tokenAmount: tokenAmountBigInt,
        issuerTxHash: txHash,
        approvedBy: actor.address,
      },
    });

    await prisma.adminActivity.create({
      data: {
        adminAddress: actor.address,
        action: "GoldIssuance",
        detailsJson: JSON.stringify({ to: recipient.address, grams: parsedGrams, reserveId: reserveId || 1, txHash }),
      },
    });

    return NextResponse.json(
      {
        success: true,
        issuance: { ...issuance, tokenAmount: issuance.tokenAmount.toString() },
      },
      { status: 201 }
    );
  } catch (err) {
    LoggerService.error("Failed to issue DSMG", err);
    return safeErrorResponse("Failed to issue DSMG.", 500);
  }
}
