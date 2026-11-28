import { ethers } from "ethers";
import { prisma } from "./prisma";
import { GoldService } from "../../../backend/services/gold.service";
import { KycService, KycVerificationStatus } from "../../../backend/services/kyc.adapter";

export const REFERENCE_GOLD_PRICE_USD_PER_GRAM = 85.40;
export const REDEMPTION_FEE_BPS = 50; // 0.50%

export interface GoldReserveSummary {
  totalVerifiedGrams: number;
  totalAllocatedGrams: number;
  outstandingTokenGrams: number;
  pendingRedemptionGrams: number;
  backingRatioPct: number;
  reconciliationStatus: "Balanced" | "Surplus" | "Deficit" | "Unreconciled";
  lastAuditAt: string | null;
}

/**
 * Resolve a User record by normalized wallet address, creating one if needed.
 */
export async function getOrCreateUserByAddress(address: string) {
  const normalized = ethers.getAddress(address.trim()).toLowerCase();
  return prisma.user.upsert({
    where: { address: normalized },
    update: {},
    create: { address: normalized },
  });
}

/**
 * Fail-closed KYC check: returns true ONLY when a real KYC provider is configured
 * AND the user's CustomerKYC record is explicitly "Verified".
 */
export async function checkUserKycVerified(userId: string): Promise<{
  verified: boolean;
  status: KycVerificationStatus;
  providerConfigured: boolean;
}> {
  const kyc = new KycService();
  const providerConfigured = kyc.isProviderConfigured();

  const record = await prisma.customerKYC.findUnique({
    where: { userId },
  });

  if (!providerConfigured) {
    return {
      verified: false,
      status: (record?.status as KycVerificationStatus) || "Unverified",
      providerConfigured: false,
    };
  }

  const status = (record?.status as KycVerificationStatus) || "Unverified";
  return {
    verified: status === "Verified",
    status,
    providerConfigured: true,
  };
}

/**
 * Compute reserve transparency summary from database records.
 */
export async function computeReserveSummary(): Promise<GoldReserveSummary> {
  const [reserves, issuances, redemptions, latestAttestation, latestReconciliation] =
    await Promise.all([
      prisma.goldReserve.findMany({ where: { status: { in: ["Verified", "Active"] } } }),
      prisma.dSMGIssuance.findMany(),
      prisma.dSMGRedemption.findMany(),
      prisma.reserveAttestation.findFirst({ orderBy: { verifiedAt: "desc" } }),
      prisma.reserveReconciliation.findFirst({ orderBy: { reconciliationDate: "desc" } }),
    ]);

  const totalVerifiedGrams = reserves.reduce((sum, r) => sum + r.quantityGrams, 0);
  const totalIssuedGrams = issuances.reduce((sum, i) => sum + i.amountGrams, 0);
  const completedRedemptionGrams = redemptions
    .filter((r) => r.status === "Completed" || r.status === "Burned")
    .reduce((sum, r) => sum + r.requestedGrams, 0);
  const pendingRedemptionGrams = redemptions
    .filter((r) => r.status === "Pending" || r.status === "Approved")
    .reduce((sum, r) => sum + r.requestedGrams, 0);

  const outstandingTokenGrams = Math.max(0, totalIssuedGrams - completedRedemptionGrams);
  const backingRatioPct =
    outstandingTokenGrams > 0
      ? Number(((totalVerifiedGrams / outstandingTokenGrams) * 100).toFixed(2))
      : totalVerifiedGrams > 0
      ? 100
      : 0;

  let reconciliationStatus: GoldReserveSummary["reconciliationStatus"] = "Unreconciled";
  if (latestReconciliation || reserves.length > 0) {
    if (totalVerifiedGrams > outstandingTokenGrams) reconciliationStatus = "Surplus";
    else if (totalVerifiedGrams === outstandingTokenGrams) reconciliationStatus = "Balanced";
    else reconciliationStatus = "Deficit";
  }

  return {
    totalVerifiedGrams,
    totalAllocatedGrams: outstandingTokenGrams,
    outstandingTokenGrams,
    pendingRedemptionGrams,
    backingRatioPct,
    reconciliationStatus,
    lastAuditAt: latestAttestation ? latestAttestation.verifiedAt.toISOString() : null,
  };
}

/**
 * Optional on-chain reserve stats helper (returns null if contract addresses are not configured).
 */
export async function getOnChainReserveStats() {
  if (!process.env.DSM_G_RESERVE_ADDRESS || !process.env.DSM_G_ISSUER_ADDRESS) {
    return null;
  }
  try {
    const signer = GoldService.getSigner();
    const reserve = new ethers.Contract(
      process.env.DSM_G_RESERVE_ADDRESS,
      ["function totalVerifiedReserveGrams() view returns (uint256)"],
      signer
    );
    const issuer = new ethers.Contract(
      process.env.DSM_G_ISSUER_ADDRESS,
      ["function totalMintedGrams() view returns (uint256)"],
      signer
    );
    return await GoldService.getReserveStats(reserve, issuer);
  } catch {
    return null;
  }
}
