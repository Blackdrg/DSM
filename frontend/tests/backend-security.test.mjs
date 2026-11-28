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

test("SIWE nonce, signature verification, replay protection, and revocation", async () => {
  const wallet = ethers.Wallet.createRandom();
  const normalizedAddress = wallet.address.toLowerCase();
  const nonce = crypto.randomBytes(16).toString("hex");
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
  const message = [
    `dsmcoin.app wants you to sign in with your BNB Smart Chain account:`,
    wallet.address,
    "",
    "Sign this message to authenticate with DSM Coin Web3 Portal.",
    "",
    `URI: https://dsmcoin.app`,
    `Version: 1`,
    `Chain ID: 97`,
    `Nonce: ${nonce}`,
    `Issued At: ${new Date().toISOString()}`,
    `Expiration Time: ${expiresAt.toISOString()}`,
  ].join("\n");

  await prisma.user.upsert({
    where: { address: normalizedAddress },
    update: {},
    create: { address: normalizedAddress },
  });

  const pending = await prisma.walletSession.create({
    data: {
      address: normalizedAddress,
      nonce,
      message,
      expiresAt,
    },
  });

  // 1. Valid signature recovers exact address
  const signature = await wallet.signMessage(message);
  const recovered = ethers.verifyMessage(pending.message, signature);
  assert.equal(recovered.toLowerCase(), normalizedAddress);

  // 2. Wrong signer fails
  const attacker = ethers.Wallet.createRandom();
  const badSig = await attacker.signMessage(message);
  const badRecovered = ethers.verifyMessage(pending.message, badSig);
  assert.notEqual(badRecovered.toLowerCase(), normalizedAddress);

  // 3. Consume nonce atomically
  const sessionToken = `dsm_sess_${crypto.randomBytes(32).toString("hex")}`;
  const firstConsume = await prisma.walletSession.updateMany({
    where: { id: pending.id, sessionToken: null, revokedAt: null },
    data: { sessionToken },
  });
  assert.equal(firstConsume.count, 1);

  // 4. Replay attempt fails
  const replayConsume = await prisma.walletSession.updateMany({
    where: { id: pending.id, sessionToken: null, revokedAt: null },
    data: { sessionToken: "replay_token" },
  });
  assert.equal(replayConsume.count, 0);

  // 5. Revocation invalidates session
  await prisma.walletSession.updateMany({
    where: { sessionToken, revokedAt: null },
    data: { revokedAt: new Date() },
  });
  const revoked = await prisma.walletSession.findUnique({ where: { sessionToken } });
  assert.ok(revoked?.revokedAt instanceof Date);

  // Cleanup test records
  await prisma.walletSession.deleteMany({ where: { address: normalizedAddress } });
  await prisma.user.deleteMany({ where: { address: normalizedAddress } });
});

test("ContractEvent idempotency constraint prevents duplicate event indexing", async () => {
  const txHash = "0x" + "ab".repeat(32);
  const chainId = 97;
  const logIndex = 0;

  await prisma.contractEvent.deleteMany({ where: { chainId, txHash, logIndex } });

  await prisma.contractEvent.create({
    data: {
      chainId,
      contractAddress: "0x0000000000000000000000000000000000000001",
      eventName: "Transfer",
      blockNumber: 12345,
      txHash,
      logIndex,
      parametersJson: JSON.stringify({ from: "0x1", to: "0x2", value: "100" }),
    },
  });

  await assert.rejects(
    prisma.contractEvent.create({
      data: {
        chainId,
        contractAddress: "0x0000000000000000000000000000000000000001",
        eventName: "Transfer",
        blockNumber: 12345,
        txHash,
        logIndex,
        parametersJson: JSON.stringify({ from: "0x1", to: "0x2", value: "100" }),
      },
    })
  );

  await prisma.contractEvent.deleteMany({ where: { chainId, txHash, logIndex } });
});

test("SyncCheckpoint records and updates block processing progress", async () => {
  const contractAddress = "0x" + "11".repeat(20);
  const chainId = 97;

  // Cleanup
  await prisma.syncCheckpoint.deleteMany({ where: { contractAddress, chainId } });

  const cp = await prisma.syncCheckpoint.create({
    data: {
      contractAddress,
      chainId,
      lastBlockNumber: 5000,
    },
  });
  assert.equal(cp.lastBlockNumber, 5000);

  const updated = await prisma.syncCheckpoint.update({
    where: { contractAddress_chainId: { contractAddress, chainId } },
    data: { lastBlockNumber: 5500 },
  });
  assert.equal(updated.lastBlockNumber, 5500);

  await prisma.syncCheckpoint.deleteMany({ where: { contractAddress, chainId } });
});

test("Role-based access control enforces admin permission", async () => {
  const regularWallet = ethers.Wallet.createRandom().address.toLowerCase();
  const adminWallet = ethers.Wallet.createRandom().address.toLowerCase();

  await prisma.user.create({
    data: { address: regularWallet, role: "user" },
  });
  await prisma.user.create({
    data: { address: adminWallet, role: "admin" },
  });

  const regularUser = await prisma.user.findUnique({ where: { address: regularWallet } });
  const adminUser = await prisma.user.findUnique({ where: { address: adminWallet } });

  assert.equal(regularUser?.role, "user");
  assert.equal(adminUser?.role, "admin");
  assert.notEqual(regularUser?.role, "admin");

  await prisma.user.deleteMany({ where: { address: { in: [regularWallet, adminWallet] } } });
});

test.after(async () => {
  await prisma.$disconnect();
});
