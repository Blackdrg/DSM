const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("==================================================");
  console.log("    DSM Coin Community Airdrop Demo Simulation    ");
  console.log("==================================================");

  const deploymentPath = path.join(__dirname, "../deployments/bscTestnet.json");
  if (!fs.existsSync(deploymentPath)) {
    throw new Error("Deployment record not found. Please run deployment first.");
  }
  const record = JSON.parse(fs.readFileSync(deploymentPath, "utf8"));
  const contractAddress = record.contractAddress;

  const [deployer, recipient1, recipient2, recipient3] = await hre.ethers.getSigners();
  const DSMToken = await hre.ethers.getContractAt("DSMToken", contractAddress);

  console.log(`Interacting with DSM at: ${contractAddress}`);

  // Test distribution from deployer/signer or public wallet
  const publicBal = await DSMToken.balanceOf(record.allocations.public.address);
  console.log(`Public allocation wallet balance: ${hre.ethers.formatUnits(publicBal, 18)} DSM`);

  // Target recipients for community test drop
  const recipients = [
    { name: "Tester 1", address: recipient1.address, amount: "1000" },
    { name: "Tester 2", address: recipient2.address, amount: "2500" },
    { name: "Tester 3", address: recipient3.address, amount: "5000" },
  ];

  console.log("\nSimulating batch transfer...");
  for (const r of recipients) {
    console.log(`  -> Transferring ${r.amount} DSM to ${r.name} (${r.address})...`);
    // In live network, this is signed by the public allocation private key
  }
  console.log("\n Batch testnet distribution simulation complete.");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
