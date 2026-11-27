const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("==================================================");
  console.log("    DSM Coin (DSM) BscScan Verification Helper   ");
  console.log("==================================================");

  const deploymentPath = path.join(__dirname, "../deployments/bscTestnet.json");
  if (!fs.existsSync(deploymentPath)) {
    throw new Error("Deployment record not found. Run 'npm run deploy:testnet' first.");
  }

  const record = JSON.parse(fs.readFileSync(deploymentPath, "utf8"));
  console.log(`Target Contract Address: ${record.contractAddress}`);
  console.log(`Network                : ${record.network} (Chain ID: ${record.chainId})`);

  const publicWallet = record.allocations.public.address;
  const liquidityWallet = record.allocations.liquidity.address;
  const rewardsWallet = record.allocations.rewards.address;
  const devWallet = record.allocations.development.address;
  const treasuryWallet = record.allocations.treasury.address;

  console.log("\nConstructor Arguments:");
  console.log(`  - publicWallet     : ${publicWallet}`);
  console.log(`  - liquidityWallet  : ${liquidityWallet}`);
  console.log(`  - rewardsWallet    : ${rewardsWallet}`);
  console.log(`  - devWallet        : ${devWallet}`);
  console.log(`  - treasuryWallet   : ${treasuryWallet}`);

  console.log("\nAttempting verification via hardhat verify...");
  try {
    await hre.run("verify:verify", {
      address: record.contractAddress,
      constructorArguments: [
        publicWallet,
        liquidityWallet,
        rewardsWallet,
        devWallet,
        treasuryWallet
      ],
    });
    console.log(" Contract verified successfully on BscScan!");
  } catch (err) {
    if (err.message.includes("Already Verified")) {
      console.log(" Contract is already verified on BscScan!");
    } else {
      console.error("Verification error:", err.message);
      console.log("\n[Manual Verification Alternative]");
      console.log("1. Go to: " + record.explorerUrl);
      console.log("2. Compiler: Single file / Standard-JSON-Input");
      console.log("3. Solidity Version: v0.8.24+commit.e11b9ed9");
      console.log("4. Optimizer: Enabled (200 runs)");
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
