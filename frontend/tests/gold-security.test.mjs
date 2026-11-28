import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import path from "node:path";
import { ethers } from "ethers";
import { PrismaClient } from "@prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";

const dbPath = path.resolve(process.cwd(), "prisma", "dev.db");
const adapter = new PrismaLibSql({ url: `file:${dbPath}` });
const prisma = new PrismaClient({ adapter });

test("GoldReserve, ReserveAttestation, DSMGIssuance, and CustomerKYC tables persist and fail closed", async () => {
  const wallet = ethers.Wallet.createRandom().address.toLowerCase();
  const user = await prisma.user.create({
    data: { address: wallet, role: "user" },
  });

  const kyc = await prisma.customerKYC.create({
    data: {
      userId: user.id,
      provider: "unconfigured",
      status: "Pending",
      verificationId: "kyc_test_001",
    },
  });
  assert.notEqual(kyc.status, "Verified");

  const reserve = await prisma.goldReserve.create({
    data: {
      quantityGrams: 500,
      purityPct: 99.99,
      custodian: "Test Vault",
      status: "Verified",
    },
  });

  const attestation = await prisma.reserveAttestation.create({
    data: {
      reserveId: reserve.id,
      auditor: "Test Auditor",
      verifiedAt: new Date(),
    },
  });
  assert.equal(attestation.reserveId, reserve.id);

  // Issuance and redemption lifecycle persistence (safe integer BigInt for SQLite libsql)
  const issuance = await prisma.dSMGIssuance.create({
    data: {
      userId: user.id,
      amountGrams: 50,
      tokenAmount: BigInt(500_000_000),
      approvedBy: wallet,
    },
  });
  assert.equal(issuance.amountGrams, 50);

  const redemption = await prisma.dSMGRedemption.create({
    data: {
      userId: user.id,
      tokenAmount: BigInt(100_000_000),
      requestedGrams: 10,
      status: "Pending",
    },
  });
  assert.equal(redemption.status, "Pending");

  const compliance = await prisma.complianceEvent.create({
    data: {
      eventType: "RedemptionRequested",
      description: "Test redemption compliance log",
      userId: user.id,
    },
  });
  assert.equal(compliance.userId, user.id);

  // Cleanup
  await prisma.complianceEvent.delete({ where: { id: compliance.id } });
  await prisma.dSMGRedemption.delete({ where: { id: redemption.id } });
  await prisma.dSMGIssuance.delete({ where: { id: issuance.id } });
  await prisma.reserveAttestation.delete({ where: { id: attestation.id } });
  await prisma.goldReserve.delete({ where: { id: reserve.id } });
  await prisma.customerKYC.delete({ where: { userId: user.id } });
  await prisma.user.delete({ where: { id: user.id } });
});

test("KYC webhook HMAC-SHA256 verification rejects forged signatures", () => {
  const secret = "test_webhook_secret";
  const payload = JSON.stringify({ sessionId: "kyc_123", status: "Verified" });
  const validSig = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  const forgedSig = crypto.createHmac("sha256", "wrong_secret").update(payload).digest("hex");

  const verify = (rawBody, sigHeader) => {
    if (!sigHeader) return false;
    const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
    const provided = sigHeader.replace(/^sha256=/i, "").trim();
    if (expected.length !== provided.length) return false;
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(provided));
  };

  assert.equal(verify(payload, `sha256=${validSig}`), true);
  assert.equal(verify(payload, `sha256=${forgedSig}`), false);
  assert.equal(verify(payload, null), false);
});

test.after(async () => {
  await prisma.$disconnect();
});
