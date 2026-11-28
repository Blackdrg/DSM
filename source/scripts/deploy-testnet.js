const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("==================================================");
  console.log("       DSM Coin (DSM) Testnet Deployment Script   ");
  console.log("==================================================");

  const network = hre.network.name;
  const chainId = hre.network.config.chainId;

  console.log(`Target Network : ${network}`);
  console.log(`Chain ID       : ${chainId}`);

  // Safety constraint: strictly enforce BNB Smart Chain Testnet (Chain ID 97)
  if (chainId !== 97 && network !== "bscTestnet") {
    console.warn(`[WARNING] Active chain ID is ${chainId}. Official BSC Testnet requires Chain ID 97.`);
    if (network === "hardhat" || network === "localhost") {
      console.log("Running in simulation/local mode...");
    } else {
      throw new Error("Execution halted: Deployment script restricted to BNB Smart Chain Testnet (Chain ID 97).");
    }
  }

  const [deployer] = await hre.ethers.getSigners();
  if (!deployer) {
    throw new Error("No deployer signer found. Please check PRIVATE_KEY configuration.");
  }
  const deployerAddress = await deployer.getAddress();
  const deployerBalance = await hre.ethers.provider.getBalance(deployerAddress);

  console.log(`Deployer       : ${deployerAddress}`);
  console.log(`Gas Balance    : ${hre.ethers.formatEther(deployerBalance)} BNB`);

  // Read recipient addresses from environment or fall back to distinct placeholders for simulation
  const publicWallet = process.env.PUBLIC_WALLET || "0x0000000000000000000000000000000000000001";
  const liquidityWallet = process.env.LIQUIDITY_WALLET || "0x0000000000000000000000000000000000000002";
  const rewardsWallet = process.env.REWARDS_WALLET || "0x0000000000000000000000000000000000000003";
  const developmentWallet = process.env.DEVELOPMENT_WALLET || "0x0000000000000000000000000000000000000004";
  const treasuryWallet = process.env.TREASURY_WALLET || "0x0000000000000000000000000000000000000005";

  const wallets = [
    { name: "Public / Community (45%)", address: publicWallet, expectedDSM: "450,000,000" },
    { name: "Liquidity (20%)", address: liquidityWallet, expectedDSM: "200,000,000" },
    { name: "Community Rewards (15%)", address: rewardsWallet, expectedDSM: "150,000,000" },
    { name: "Development / Ops (10%)", address: developmentWallet, expectedDSM: "100,000,000" },
    { name: "Treasury (10%)", address: treasuryWallet, expectedDSM: "100,000,000" }
  ];

  console.log("\nAllocation Recipients:");
  wallets.forEach((w) => console.log(`  - ${w.name}: ${w.address}`));

  // Validation: Zero address check
  for (const w of wallets) {
    if (!hre.ethers.isAddress(w.address) || w.address === hre.ethers.ZeroAddress) {
      throw new Error(`Invalid address configured for ${w.name}: ${w.address}`);
    }
  }

  // Validation: Duplicate address check
  const addrSet = new Set(wallets.map((w) => w.address.toLowerCase()));
  if (addrSet.size !== 5) {
    throw new Error("All five allocation addresses must be strictly unique and distinct!");
  }

  console.log("\nDeploying DSMToken contract...");
  const DSMToken = await hre.ethers.getContractFactory("DSMToken");
  const dsmToken = await DSMToken.deploy(
    publicWallet,
    liquidityWallet,
    rewardsWallet,
    developmentWallet,
    treasuryWallet
  );

  await dsmToken.waitForDeployment();
  const contractAddress = await dsmToken.getAddress();
  const deploymentTx = dsmToken.deploymentTransaction();

  console.log(`\n Contract Deployed Successfully!`);
  console.log(`Contract Address : ${contractAddress}`);
  console.log(`Tx Hash          : ${deploymentTx ? deploymentTx.hash : "N/A"}`);

  // Verification reads
  const name = await dsmToken.name();
  const symbol = await dsmToken.symbol();
  const decimals = await dsmToken.decimals();
  const totalSupply = await dsmToken.totalSupply();

  console.log(`Token Metadata   : ${name} (${symbol}), ${decimals} Decimals`);
  console.log(`Total Supply     : ${hre.ethers.formatUnits(totalSupply, decimals)} DSM`);

  // Write deployment record
  const deploymentDir = path.join(__dirname, "../deployments");
  if (!fs.existsSync(deploymentDir)) {
    fs.mkdirSync(deploymentDir, { recursive: true });
  }

  const record = {
    network: network,
    chainId: chainId,
    contractAddress: contractAddress,
    deploymentTxHash: deploymentTx ? deploymentTx.hash : null,
    deployerAddress: deployerAddress,
    tokenName: name,
    tokenSymbol: symbol,
    decimals: Number(decimals),
    totalSupply: hre.ethers.formatUnits(totalSupply, decimals),
    compilerVersion: "0.8.24",
    deployedAt: new Date().toISOString(),
    allocations: {
      public: { address: publicWallet, amount: "450000000 DSM", percentage: "45%" },
      liquidity: { address: liquidityWallet, amount: "200000000 DSM", percentage: "20%" },
      rewards: { address: rewardsWallet, amount: "150000000 DSM", percentage: "15%" },
      development: { address: developmentWallet, amount: "100000000 DSM", percentage: "10%" },
      treasury: { address: treasuryWallet, amount: "100000000 DSM", percentage: "10%" }
    },
    explorerUrl: `https://testnet.bscscan.com/token/${contractAddress}`
  };

  const recordPath = path.join(deploymentDir, "bscTestnet.json");
  fs.writeFileSync(recordPath, JSON.stringify(record, null, 2));
  console.log(`\nDeployment details saved to: ${recordPath}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\nDeployment failed with error:", error);
    process.exit(1);
  });
