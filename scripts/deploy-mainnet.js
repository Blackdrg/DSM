const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

/**
 * GATED PRODUCTION MAINNET DEPLOYMENT SCRIPT
 * Target: BNB Smart Chain Mainnet (Chain ID 56)
 * Requires explicit environment approval variable: CONFIRM_MAINNET_LAUNCH="YES_DEPLOY_DSM_MAINNET"
 */
async function main() {
  console.log("===============================================================");
  console.log("       DSM COIN PRODUCTION MAINNET DEPLOYMENT PIPELINE         ");
  console.log("===============================================================");

  const network = hre.network.name;
  const chainId = hre.network.config.chainId;

  console.log(`Active Network: ${network}`);
  console.log(`Chain ID      : ${chainId}`);

  // Safety Gate 1: Check Chain ID is exactly 56 (BNB Smart Chain Mainnet)
  if (chainId !== 56) {
    throw new Error(
      `ABORT: Network Chain ID is ${chainId}. Production launch is restricted to BNB Smart Chain Mainnet (Chain ID 56).`
    );
  }

  // Safety Gate 2: Explicit human authorization flag check
  const confirmation = process.env.CONFIRM_MAINNET_LAUNCH;
  if (confirmation !== "YES_DEPLOY_DSM_MAINNET") {
    console.error("\n[SAFETY LOCK ACTIVE]");
    console.error("Mainnet deployment requires explicit multi-stakeholder authorization.");
    console.error("To proceed, set CONFIRM_MAINNET_LAUNCH='YES_DEPLOY_DSM_MAINNET' in your environment.");
    process.exit(1);
  }

  const [deployer] = await hre.ethers.getSigners();
  if (!deployer) {
    throw new Error("No deployer signer detected. Check PRIVATE_KEY in .env");
  }
  const deployerAddress = await deployer.getAddress();
  const gasBalance = await hre.ethers.provider.getBalance(deployerAddress);

  console.log(`Deployer Address : ${deployerAddress}`);
  console.log(`BNB Gas Balance  : ${hre.ethers.formatEther(gasBalance)} BNB`);

  if (gasBalance < hre.ethers.parseEther("0.05")) {
    throw new Error("Insufficient BNB balance for deployment and contract verification gas.");
  }

  // Read production recipient addresses
  const publicWallet = process.env.MAINNET_PUBLIC_WALLET;
  const liquidityWallet = process.env.MAINNET_LIQUIDITY_WALLET;
  const rewardsWallet = process.env.MAINNET_REWARDS_WALLET;
  const devWallet = process.env.MAINNET_DEVELOPMENT_WALLET;
  const treasuryWallet = process.env.MAINNET_TREASURY_WALLET;

  const wallets = [
    { name: "Public (45%)", address: publicWallet },
    { name: "Liquidity (20%)", address: liquidityWallet },
    { name: "Rewards (15%)", address: rewardsWallet },
    { name: "Dev/Ops (10%)", address: devWallet },
    { name: "Treasury (10%)", address: treasuryWallet },
  ];

  console.log("\nVerifying Mainnet Recipient Addresses:");
  for (const w of wallets) {
    console.log(`  - ${w.name}: ${w.address}`);
    if (!w.address || !hre.ethers.isAddress(w.address) || w.address === hre.ethers.ZeroAddress) {
      throw new Error(`Invalid address configured for ${w.name}: ${w.address}`);
    }
  }

  // Verify uniqueness
  const uniqueSet = new Set(wallets.map((w) => w.address.toLowerCase()));
  if (uniqueSet.size !== 5) {
    throw new Error("All five production allocation addresses must be strictly unique!");
  }

  console.log("\nDeploying DSMToken to BNB Smart Chain Mainnet...");
  const DSMToken = await hre.ethers.getContractFactory("DSMToken");
  const dsmToken = await DSMToken.deploy(
    publicWallet,
    liquidityWallet,
    rewardsWallet,
    devWallet,
    treasuryWallet
  );

  await dsmToken.waitForDeployment();
  const contractAddress = await dsmToken.getAddress();
  const tx = dsmToken.deploymentTransaction();

  console.log("\n MAINNET DEPLOYMENT SUCCESSFUL!");
  console.log(`Contract Address : ${contractAddress}`);
  console.log(`Tx Hash          : ${tx ? tx.hash : "N/A"}`);
  console.log(`Explorer Link    : https://bscscan.com/token/${contractAddress}`);

  const record = {
    network: "bscMainnet",
    chainId: 56,
    contractAddress: contractAddress,
    deploymentTxHash: tx ? tx.hash : null,
    deployerAddress: deployerAddress,
    tokenName: "DSM Coin",
    tokenSymbol: "DSM",
    decimals: 18,
    totalSupply: "1000000000",
    deployedAt: new Date().toISOString(),
    allocations: {
      public: publicWallet,
      liquidity: liquidityWallet,
      rewards: rewardsWallet,
      development: devWallet,
      treasury: treasuryWallet,
    },
    explorerUrl: `https://bscscan.com/token/${contractAddress}`,
  };

  const deploymentDir = path.join(__dirname, "../deployments");
  if (!fs.existsSync(deploymentDir)) {
    fs.mkdirSync(deploymentDir, { recursive: true });
  }
  fs.writeFileSync(path.join(deploymentDir, "bscMainnet.json"), JSON.stringify(record, null, 2));
  console.log(`Deployment logged to: deployments/bscMainnet.json`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Mainnet deployment failed:", err);
    process.exit(1);
  });
