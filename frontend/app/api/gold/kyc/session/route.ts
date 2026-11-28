import { NextResponse } from "next/server";
import { prisma } from "../../../../../lib/prisma";
import { WalletService } from "../../../../../lib/backend/wallet.service";
import { safeErrorResponse } from "../../../../../lib/backend/validation";
import { LoggerService } from "../../../../../lib/backend/logger.service";
import { KycService } from "../../../../../../backend/services/kyc.adapter";
import { getOrCreateUserByAddress } from "../../../../../lib/backend/gold.controller";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const session = await WalletService.validateSession(request);
    if (!session.valid || !session.address) {
      return NextResponse.json({ error: "Unauthorized: Wallet session required." }, { status: 401 });
    }

    const user = await getOrCreateUserByAddress(session.address);
    const kycService = new KycService();
    const providerConfigured = kycService.isProviderConfigured();
    const providerName = process.env.KYC_PROVIDER || "unconfigured";

    const verificationId = await kycService.startVerification(user.address);

    // Fail-closed: never auto-verify; status remains "Pending" until external provider callback confirms
    const record = await prisma.customerKYC.upsert({
      where: { userId: user.id },
      update: {
        provider: providerName,
        status: "Pending",
        verificationId,
        updatedAt: new Date(),
      },
      create: {
        userId: user.id,
        provider: providerName,
        status: "Pending",
        verificationId,
      },
    });

    await prisma.complianceEvent.create({
      data: {
        eventType: "KycSessionStarted",
        description: providerConfigured
          ? `KYC session ${verificationId} initiated with ${providerName}.`
          : `KYC session ${verificationId} logged; fail-closed until real KYC provider is configured.`,
        userId: user.id,
      },
    });

    return NextResponse.json(
      {
        success: true,
        sessionId: verificationId,
        provider: record.provider,
        status: record.status,
        providerConfigured,
        message: providerConfigured
          ? "Verification session initiated. Complete identity check with provider."
          : "KYC session recorded as Pending. Restricted operations remain blocked until a live KYC provider is configured.",
      },
      { status: 201 }
    );
  } catch (err) {
    LoggerService.error("Failed to start KYC session", err);
    return safeErrorResponse("Failed to start KYC session.", 500);
  }
}
