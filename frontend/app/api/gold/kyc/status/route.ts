import { NextResponse } from "next/server";
import { prisma } from "../../../../../lib/prisma";
import { WalletService } from "../../../../../lib/backend/wallet.service";
import { safeErrorResponse } from "../../../../../lib/backend/validation";
import { LoggerService } from "../../../../../lib/backend/logger.service";
import { KycService } from "../../../../../../backend/services/kyc.adapter";
import {
  checkUserKycVerified,
  getOrCreateUserByAddress,
} from "../../../../../lib/backend/gold.controller";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const session = await WalletService.validateSession(request);
    if (!session.valid || !session.address) {
      return NextResponse.json({ error: "Unauthorized: Wallet session required." }, { status: 401 });
    }

    const user = await getOrCreateUserByAddress(session.address);
    const kycCheck = await checkUserKycVerified(user.id);
    const [record, history] = await Promise.all([
      prisma.customerKYC.findUnique({ where: { userId: user.id } }),
      prisma.complianceEvent.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        take: 20,
      }),
    ]);

    const kycService = new KycService();
    return NextResponse.json({
      success: true,
      status: kycCheck.status,
      verified: kycCheck.verified,
      provider: record?.provider || process.env.KYC_PROVIDER || "unconfigured",
      providerConfigured: kycService.isProviderConfigured(),
      verificationId: record?.verificationId || null,
      updatedAt: record?.updatedAt?.toISOString() || null,
      requirements: [
        "Government-issued Photo ID (Passport / National ID)",
        "Proof of Residential Address (issued within 90 days)",
        "Liveness & Sanctions / AML Screening",
        "Wallet Address Ownership Signature",
      ],
      history,
    });
  } catch (err) {
    LoggerService.error("Failed to load KYC status", err);
    return safeErrorResponse("Failed to load KYC status.", 500);
  }
}
