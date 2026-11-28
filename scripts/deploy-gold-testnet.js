const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

/**
 * DSM GOLD TESTNET DEPLOYMENT & LIFECYCLE SCRIPT
 * Deploys all five DSM Gold suite contracts (DSMGoldAccess, DSMGoldToken,
 * DSMGoldReserve, DSMGoldIssuer, DSMGoldRedemption), configures AccessControl
 * roles, and saves addresses + transaction hashes to deployments/gold-<network>.json.
 */
async function main() {
  const network = hre.network.name;
  const chainId = hre.network.config.chainId || 31337;

  console.log("===============================================================");
  console.log("        DSM GOLD SMART-CONTRACT SUITE DEPLOYMENT               ");
  console.log("===============================================================");
  console.log(`Network  : ${network}`);
  console.log(`Chain ID : ${chainId}`);

  const [deployer] = await hre.ethers.getSigners();
  if (!deployer) {
    throw new Error("No deployer signer configured. Check PRIVATE_KEY in .env");
  }
  const deployerAddress = await deployer.getAddress();
  const balanceWei = await hre.ethers.provider.getBalance(deployerAddress);
  const balanceEth = hre.ethers.formatEther(balanceWei);

  console.log(`Deployer : ${deployerAddress}`);
  console.log(`Balance  : ${balanceEth} ${chainId === 97 ? "tBNB" : "ETH"}\n`);

  if (chainId === 97 && balanceWei < hre.ethers.parseEther("0.005")) {
    throw new Error(
      `Insufficient tBNB on ${deployerAddress} (${balanceEth} tBNB). ` +
        `Fund with at least 0.01-0.05 tBNB from https://www.bnbchain.org/en/testnet-faucet before deploying.`
    );
  }

  async function deployAndRecord(name, args = []) {
    const Factory = await hre.ethers.getContractFactory(name);
    const contract = await Factory.deploy(...args);
    await contract.waitForDeployment();
    const address = await contract.getAddress();
    const tx = contract.deploymentTransaction();
    const txHash = tx ? tx.hash : null;
    console.log(`✓ ${name.padEnd(18)} : ${address} (tx: ${txHash || "n/a"})`);
    return {
      contract,
      record: {
        address,
        txHash,
        explorerUrl:
          chainId === 97 ? `https://testnet.bscscan.com/address/${address}` : null,
      },
    };
  }

  // 1-5. Deploy all five DSM Gold contracts
  const access = await deployAndRecord("DSMGoldAccess");
  const token = await deployAndRecord("DSMGoldToken");
  const reserve = await deployAndRecord("DSMGoldReserve");
  const issuer = await deployAndRecord("DSMGoldIssuer", [token.record.address]);
  const redemption = await deployAndRecord("DSMGoldRedemption", [token.record.address]);

  // Wire AccessControl Roles
  const MINTER_ROLE = await token.contract.MINTER_ROLE();
  await (await token.contract.grantRole(MINTER_ROLE, issuer.record.address)).wait();
  await (await token.contract.grantRole(MINTER_ROLE, redemption.record.address)).wait();

  const RESERVE_UPDATER_ROLE = await reserve.contract.RESERVE_UPDATER_ROLE();
  await (await reserve.contract.grantRole(RESERVE_UPDATER_ROLE, issuer.record.address)).wait();
  console.log("✓ AccessControl roles configured (MINTER_ROLE, RESERVE_UPDATER_ROLE)");

  // Local lifecycle simulation on hardhat/localhost
  if (network === "hardhat" || network === "localhost") {
    console.log("\nRunning local lifecycle simulation...");
    await (
      await reserve.contract.addReserve(1, 1000, "Simulated Independent Auditor", "ipfs://dsmg-audit-1")
    ).wait();
    await (await issuer.contract.updateVerifiedReserve(1000)).wait();
    await (await issuer.contract.issue(deployerAddress, 10, 1, hre.ethers.parseUnits("100", 18))).wait();
    const REDEMPTION_ROLE = await redemption.contract.REDEMPTION_ROLE();
    await (await redemption.contract.grantRole(REDEMPTION_ROLE, deployerAddress)).wait();
    await (await redemption.contract.requestRedemption(hre.ethers.parseUnits("50", 18))).wait();
    await (await redemption.contract.markProcessed(0)).wait();
    console.log("✓ Lifecycle simulation complete (Reserve -> Issue 100 DSMG -> Redeem 50 DSMG -> Processed)");
  }

  const deploymentDir = path.join(__dirname, "../deployments");
  if (!fs.existsSync(deploymentDir)) {
    fs.mkdirSync(deploymentDir, { recursive: true });
  }

  const manifest = {
    network,
    chainId,
    deployedAt: new Date().toISOString(),
    deployer: deployerAddress,
    contracts: {
      DSMGoldAccess: access.record,
      DSMGoldToken: token.record,
      DSMGoldReserve: reserve.record,
      DSMGoldIssuer: issuer.record,
      DSMGoldRedemption: redemption.record,
    },
  };

  const outFile = path.join(deploymentDir, `gold-${network}.json`);
  fs.writeFileSync(outFile, JSON.stringify(manifest, null, 2));
  console.log(`\n✓ Saved deployment manifest to ${outFile}`);
}

main().catch((err) => {
  console.error(err.message || err);
  process.exitCode = 1;
});
