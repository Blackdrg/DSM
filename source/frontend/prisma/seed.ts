import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding DSM Coin initial database records...");

  // 1. Create Core System Accounts (normalized lowercase)
  const adminAddress = "0x3841a1B2C8d8Eb9A93427E87140B480436dF0381".toLowerCase();
  const user = await prisma.user.upsert({
    where: { address: adminAddress },
    update: {},
    create: {
      address: adminAddress,
      displayName: "DSM Core Treasury",
      role: "admin",
    },
  });
  console.log(`✓ Seeded Admin User: ${user.address}`);

  // 2. Create Initial Proposals
  const p1 = await prisma.proposal.upsert({
    where: { proposalId: "DSM-P-001" },
    update: {},
    create: {
      proposalId: "DSM-P-001",
      title: "Deploy Dedicated PinkLock 1-Year LP Lock on PancakeSwap",
      description: "Lock 100% of the initial 200,000,000 DSM / BNB Liquidity Pool tokens for 365 days on PinkLock upon mainnet deployment.",
      category: "Treasury",
      author: adminAddress,
      status: "Active",
      votesFor: "8450000000000000000000000", // 8.45M DSM
      votesAgainst: "120000000000000000000000", // 120k DSM
      quorumNeeded: "5000000000000000000000000", // 5M DSM
      deadline: new Date(Date.now() + 10 * 86400 * 1000),
    },
  });
  console.log(`✓ Seeded Proposal: ${p1.proposalId}`);

  // 3. Create Initial Reward Campaigns
  const c1 = await prisma.rewardCampaign.upsert({
    where: { campaignId: 1 },
    update: {},
    create: {
      campaignId: 1,
      title: "Black & Gold Meme Creators Initiative",
      description: "Submit original high-engagement DSM memes on X/Twitter to earn 10,000 DSM.",
      rewardPerClaim: "10000000000000000000000", // 10k DSM
      totalPool: "1000000000000000000000000",   // 1M DSM
      claimedCount: 34,
      maxClaims: 100,
      active: true,
      deadline: new Date(Date.now() + 20 * 86400 * 1000),
    },
  });
  console.log(`✓ Seeded Reward Campaign: ${c1.title}`);

  console.log("Database seeding completed successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
