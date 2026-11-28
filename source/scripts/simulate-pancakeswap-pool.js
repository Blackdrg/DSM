const hre = require("hardhat");

/**
 * DSM COIN PANCAKESWAP LIQUIDITY POOL SIMULATOR
 * Simulates AMM constant product (x * y = k) mechanics for the planned launch.
 * Budget: ₹10,000–₹20,000 (~0.25 to 0.50 BNB) paired with 200,000,000 DSM (20% supply).
 */
async function main() {
  console.log("===============================================================");
  console.log("    DSM Coin PancakeSwap AMM Liquidity & Slippage Simulation   ");
  console.log("===============================================================");

  const bnbPriceUSD = 650; // Reference BNB market price
  const inrToUsdRate = 86; // Reference INR/USD

  // Case A: Minimum Liquidity Budget (₹10,000)
  const inrBudgetMin = 10000;
  const usdBudgetMin = inrBudgetMin / inrToUsdRate;
  const bnbAmountMin = usdBudgetMin / bnbPriceUSD;

  // Case B: Maximum Liquidity Budget (₹20,000)
  const inrBudgetMax = 20000;
  const usdBudgetMax = inrBudgetMax / inrToUsdRate;
  const bnbAmountMax = usdBudgetMax / bnbPriceUSD;

  const dsmLiquidityTokens = 200000000; // 200M DSM (20%)

  console.log(`\nAllocation Tokens Dedicated : ${dsmLiquidityTokens.toLocaleString()} DSM (20%)`);
  console.log(`Reference BNB Price         : $${bnbPriceUSD} USD`);

  function evaluatePool(label, inrBudget, usdBudget, bnbBudget) {
    console.log(`\n--- Scenario: ${label} (₹${inrBudget.toLocaleString()} / ~$${usdBudget.toFixed(2)}) ---`);
    console.log(`Paired BNB           : ${bnbBudget.toFixed(4)} BNB`);
    
    const priceInBNB = bnbBudget / dsmLiquidityTokens;
    const priceInUSD = priceInBNB * bnbPriceUSD;
    const priceInINR = priceInUSD * inrToUsdRate;
    const initialMarketCap = priceInUSD * 1000000000; // 1B Total Supply

    console.log(`Starting Price/DSM   : $${priceInUSD.toExponential(4)} USD (₹${priceInINR.toFixed(6)})`);
    console.log(`Initial Implied MCap : $${initialMarketCap.toFixed(2)} USD (₹${(initialMarketCap * inrToUsdRate).toLocaleString()})`);

    // AMM Constant Product: k = x * y
    const k = dsmLiquidityTokens * bnbBudget;

    // Simulate Buy Slippage for a ₹1,000 buy (~$11.60 USD)
    const buyUsd = 1000 / inrToUsdRate;
    const buyBnb = buyUsd / bnbPriceUSD;

    const newBnb = bnbBudget + buyBnb;
    const newDsm = k / newBnb;
    const dsmReceived = dsmLiquidityTokens - newDsm;
    const effectivePrice = buyBnb / dsmReceived;
    const priceImpactPct = ((effectivePrice - priceInBNB) / priceInBNB) * 100;

    console.log(`Impact on ₹1,000 Buy :`);
    console.log(`  -> DSM Received    : ${Math.round(dsmReceived).toLocaleString()} DSM`);
    console.log(`  -> Price Impact    : +${priceImpactPct.toFixed(2)}%`);
  }

  evaluatePool("Minimum Plan", inrBudgetMin, usdBudgetMin, bnbAmountMin);
  evaluatePool("Target Plan", inrBudgetMax, usdBudgetMax, bnbAmountMax);

  console.log("\n===============================================================");
  console.log("PancakeSwap Router v2 Deployment Command Outline:");
  console.log("---------------------------------------------------------------");
  console.log("1. Approve Router: router.approve(PANCAKE_ROUTER, ALLOCATION_LIQUIDITY)");
  console.log("2. Add Liquidity : router.addLiquidityETH(");
  console.log("     DSM_CONTRACT_ADDRESS,");
  console.log("     ethers.parseUnits('200000000', 18),");
  console.log("     0, 0, deployerAddress, deadline,");
  console.log("     { value: ethers.parseEther('0.35') }");
  console.log("   )");
  console.log("3. Lock LP Tokens: Deposit pair LP to PinkLock / Team Finance locker.");
  console.log("===============================================================");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
