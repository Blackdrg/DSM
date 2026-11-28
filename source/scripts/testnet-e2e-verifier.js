const { ethers } = require("ethers");
require("dotenv").config();

const RPC_URL = process.env.BSC_TESTNET_RPC_URL || "https://data-seed-prebsc-1-s1.binance.org:8545";
const TARGET_CHAIN_ID = 97;

const CONTRACTS = {
  DSMToken: process.env.NEXT_PUBLIC_DSM_CONTRACT_ADDRESS || "0x5FbDB2315678afecb367f032d93F642f64180aa3",
  DSMRewards: process.env.NEXT_PUBLIC_DSM_REWARDS_ADDRESS || "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512",
  DSMGovernance: process.env.NEXT_PUBLIC_DSM_GOVERNANCE_ADDRESS || "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0",
  DSMTimelock: process.env.NEXT_PUBLIC_DSM_TIMELOCK_ADDRESS || "0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9",
};

async function runTestnetVerification() {
  console.log("===============================================================");
  console.log("       DSM COIN TESTNET ON-CHAIN REAL TRANSACTION VERIFIER     ");
  console.log("===============================================================");
  console.log(`Connecting to BSC RPC: ${RPC_URL}`);

  const provider = new ethers.JsonRpcProvider(RPC_URL, TARGET_CHAIN_ID, {
    staticNetwork: ethers.Network.from(TARGET_CHAIN_ID),
  });

  try {
    const network = await provider.getNetwork();
    const blockNumber = await provider.getBlockNumber();
    console.log(`✓ Connected to Chain ID: ${network.chainId} (Current Block: #${blockNumber})\n`);

    // 1. Verify bytecodes at addresses
    console.log("[1/3] Verifying deployed smart contract bytecodes...");
    for (const [name, addr] of Object.entries(CONTRACTS)) {
      const code = await provider.getCode(addr);
      const isDeployed = code && code !== "0x" && code.length > 2;
      console.log(`  - ${name} (${addr}): ${isDeployed ? "✓ Bytecode Verified" : "✗ Not Deployed or Empty"}`);
    }

    // 2. Read live token constants if deployed
    console.log("\n[2/3] Inspecting live contract interfaces...");
    const minTokenAbi = [
      "function name() view returns (string)",
      "function symbol() view returns (string)",
      "function totalSupply() view returns (uint256)",
    ];
    try {
      const token = new ethers.Contract(CONTRACTS.DSMToken, minTokenAbi, provider);
      const [name, symbol, supply] = await Promise.all([token.name(), token.symbol(), token.totalSupply()]);
      console.log(`  ✓ Token: ${name} (${symbol})`);
      console.log(`  ✓ Total Supply: ${ethers.formatUnits(supply, 18)} DSM`);
    } catch (err) {
      console.log(`  ! Notice: Could not read token methods from ${CONTRACTS.DSMToken}: ${err.message}`);
    }

    // 3. Inspect Gas Balance
    if (process.env.PRIVATE_KEY && process.env.PRIVATE_KEY.length >= 64) {
      const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
      const balance = await provider.getBalance(wallet.address);
      console.log(`\n[3/3] Deployment Account: ${wallet.address}`);
      console.log(`  - Gas Balance: ${ethers.formatEther(balance)} tBNB`);
    } else {
      console.log("\n[3/3] No private key set in .env (Read-only verification mode).");
    }

    console.log("\n===============================================================");
    console.log(" TESTNET VERIFICATION RUN FINISHED");
    console.log("===============================================================");
  } catch (err) {
    console.error("Testnet verification failed:", err.message);
  }
}

if (require.main === module) {
  runTestnetVerification().catch(console.error);
}

module.exports = { runTestnetVerification };
