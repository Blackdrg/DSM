const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

/**
 * UNIFIED MULTI-CONTRACT TESTNET DEPLOYMENT SCRIPT
 * Deploys the complete DSM Coin decentralized suite:
 * 1. DSMToken.sol (ERC-20 fixed supply)
 * 2. DSMRewards.sol (Campaign incentive distributor)
 * 3. DSMGovernance.sol (On-chain voting protocol)
 * 4. DSMTimelock.sol (Treasury & LP vesting vault)
 */
async function main() {
  console.log("===============================================================");
  console.log("       DSM COIN COMPLETE MULTI-CONTRACT TESTNET DEPLOYMENT      ");
  console.log("===============================================================");

  const network = hre.network.name;
  const chainId = hre.network.config.chainId;

  console.log(`Target Network : ${network}`);
  console.log(`Chain ID       : ${chainId}`);

  if (chainId !== 97 && network !== "bscTestnet") {
    console.warn(`[NOTICE] Active Chain ID is ${chainId}. Running in simulation/local mode...`);
  }

  const [deployer] = await hre.ethers.getSigners();
  if (!deployer) {
    throw new Error("No deployer signer detected. Check PRIVATE_KEY in .env");
  }
  const deployerAddress = await deployer.getAddress();
  const gasBalance = await hre.ethers.provider.getBalance(deployerAddress);

  console.log(`Deployer       : ${deployerAddress}`);
  console.log(`Gas Balance    : ${hre.ethers.formatEther(gasBalance)} BNB\n`);

  // Allocation Wallets
  const publicWallet = process.env.PUBLIC_WALLET || "0x0000000000000000000000000000000000000001";
  const liquidityWallet = process.env.LIQUIDITY_WALLET || "0x0000000000000000000000000000000000000002";
  const rewardsWallet = process.env.REWARDS_WALLET || "0x0000000000000000000000000000000000000003";
  const devWallet = process.env.DEVELOPMENT_WALLET || "0x0000000000000000000000000000000000000004";
  const treasuryWallet = process.env.TREASURY_WALLET || "0x0000000000000000000000000000000000000005";

  // Step 1: Deploy DSMToken
  console.log("[1/4] Deploying DSMToken...");
  const DSMTokenFactory = await hre.ethers.getContractFactory("DSMToken");
  const dsmToken = await DSMTokenFactory.deploy(
    publicWallet,
    liquidityWallet,
    rewardsWallet,
    devWallet,
    treasuryWallet
  );
  await dsmToken.waitForDeployment();
  const tokenAddress = await dsmToken.getAddress();
  const tokenTx = dsmToken.deploymentTransaction();
  console.log(`      ✓ DSMToken Deployed at : ${tokenAddress}`);

  // Step 2: Deploy DSMRewards
  console.log("[2/4] Deploying DSMRewards...");
  const DSMRewardsFactory = await hre.ethers.getContractFactory("DSMRewards");
  const dsmRewards = await DSMRewardsFactory.deploy(tokenAddress);
  await dsmRewards.waitForDeployment();
  const rewardsAddress = await dsmRewards.getAddress();
  const rewardsTx = dsmRewards.deploymentTransaction();
  console.log(`      ✓ DSMRewards Deployed at: ${rewardsAddress}`);

  // Step 3: Deploy DSMGovernance
  console.log("[3/4] Deploying DSMGovernance...");
  const DSMGovernanceFactory = await hre.ethers.getContractFactory("DSMGovernance");
  const dsmGovernance = await DSMGovernanceFactory.deploy(tokenAddress);
  await dsmGovernance.waitForDeployment();
  const governanceAddress = await dsmGovernance.getAddress();
  const governanceTx = dsmGovernance.deploymentTransaction();
  console.log(`      ✓ DSMGovernance at      : ${governanceAddress}`);

  // Step 4: Deploy DSMTimelock
  console.log("[4/4] Deploying DSMTimelock...");
  const DSMTimelockFactory = await hre.ethers.getContractFactory("DSMTimelock");
  const dsmTimelock = await DSMTimelockFactory.deploy(tokenAddress);
  await dsmTimelock.waitForDeployment();
  const timelockAddress = await dsmTimelock.getAddress();
  const timelockTx = dsmTimelock.deploymentTransaction();
  console.log(`      ✓ DSMTimelock at        : ${timelockAddress}`);

  // Save complete deployment registry
  const deploymentDir = path.join(__dirname, "../deployments");
  if (!fs.existsSync(deploymentDir)) {
    fs.mkdirSync(deploymentDir, { recursive: true });
  }

  const completeRecord = {
    network,
    chainId,
    deployedAt: new Date().toISOString(),
    deployer: deployerAddress,
    contracts: {
      DSMToken: {
        address: tokenAddress,
        txHash: tokenTx ? tokenTx.hash : null,
        explorerUrl: `https://testnet.bscscan.com/token/${tokenAddress}`,
        totalSupply: "1,000,000,000 DSM",
        allocations: {
          public: { address: publicWallet, amount: "450,000,000 DSM" },
          liquidity: { address: liquidityWallet, amount: "200,000,000 DSM" },
          rewards: { address: rewardsWallet, amount: "150,000,000 DSM" },
          development: { address: devWallet, amount: "100,000,000 DSM" },
          treasury: { address: treasuryWallet, amount: "100,000,000 DSM" },
        },
      },
      DSMRewards: {
        address: rewardsAddress,
        txHash: rewardsTx ? rewardsTx.hash : null,
        explorerUrl: `https://testnet.bscscan.com/address/${rewardsAddress}`,
      },
      DSMGovernance: {
        address: governanceAddress,
        txHash: governanceTx ? governanceTx.hash : null,
        explorerUrl: `https://testnet.bscscan.com/address/${governanceAddress}`,
        quorum: "5,000,000 DSM",
        proposalThreshold: "100,000 DSM",
      },
      DSMTimelock: {
        address: timelockAddress,
        txHash: timelockTx ? timelockTx.hash : null,
        explorerUrl: `https://testnet.bscscan.com/address/${timelockAddress}`,
      },
    },
  };

  const outputPath = path.join(deploymentDir, "bscTestnetAll.json");
  fs.writeFileSync(outputPath, JSON.stringify(completeRecord, null, 2));

  console.log("\n===============================================================");
  console.log(" COMPLETE MULTI-CONTRACT DEPLOYMENT FINISHED!");
  console.log(` Registry saved to: ${outputPath}`);
  console.log("===============================================================");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Multi-contract deployment failed:", err);
    process.exit(1);
  });
