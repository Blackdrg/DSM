const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { execSync } = require("child_process");

function hashFile(filePath) {
  if (!fs.existsSync(filePath)) return null;
  const content = fs.readFileSync(filePath);
  return crypto.createHash("sha256").update(content).digest("hex");
}

function getGitCommit() {
  try {
    return execSync("git rev-parse HEAD", { encoding: "utf8", stdio: ["pipe", "pipe", "ignore"] }).trim();
  } catch {
    return "UNCOMMITTED_INITIAL_TREE";
  }
}

function getGitBranch() {
  try {
    return execSync("git rev-parse --abbrev-ref HEAD", { encoding: "utf8", stdio: ["pipe", "pipe", "ignore"] }).trim();
  } catch {
    return "main";
  }
}

function generateReleaseManifest() {
  console.log("Generating DSM Coin Cryptographic Release Manifest...");

  const rootDir = path.resolve(__dirname, "..");
  const artifactsDir = path.join(rootDir, "artifacts", "contracts");

  // Track contract artifact hashes
  const contracts = ["DSMToken.sol/DSMToken.json", "DSMRewards.sol/DSMRewards.json", "DSMGovernance.sol/DSMGovernance.json", "DSMTimelock.sol/DSMTimelock.json"];
  const contractHashes = {};

  for (const c of contracts) {
    const fullPath = path.join(artifactsDir, c);
    contractHashes[c] = hashFile(fullPath);
  }

  const manifest = {
    releaseId: `DSM-REL-${Date.now()}`,
    timestamp: new Date().toISOString(),
    git: {
      commit: getGitCommit(),
      branch: getGitBranch(),
    },
    compiler: {
      solc: "0.8.24",
      evmTarget: "paris",
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
    lockfiles: {
      rootPackageLockSha256: hashFile(path.join(rootDir, "package-lock.json")),
      frontendPackageLockSha256: hashFile(path.join(rootDir, "frontend", "package-lock.json")),
    },
    contracts: {
      DSMToken: {
        soliditySha256: hashFile(path.join(rootDir, "contracts", "DSMToken.sol")),
        artifactSha256: contractHashes["DSMToken.sol/DSMToken.json"],
      },
      DSMRewards: {
        soliditySha256: hashFile(path.join(rootDir, "contracts", "DSMRewards.sol")),
        artifactSha256: contractHashes["DSMRewards.sol/DSMRewards.json"],
      },
      DSMGovernance: {
        soliditySha256: hashFile(path.join(rootDir, "contracts", "DSMGovernance.sol")),
        artifactSha256: contractHashes["DSMGovernance.sol/DSMGovernance.json"],
      },
      DSMTimelock: {
        soliditySha256: hashFile(path.join(rootDir, "contracts", "DSMTimelock.sol")),
        artifactSha256: contractHashes["DSMTimelock.sol/DSMTimelock.json"],
      },
    },
    deploymentRegistry: {
      testnetSha256: hashFile(path.join(rootDir, "deployments", "bscTestnetAll.json")),
    },
  };

  const outputPath = path.join(rootDir, "deployments", "release-manifest.json");
  fs.writeFileSync(outputPath, JSON.stringify(manifest, null, 2));
  console.log(`✓ Release Manifest written to: ${outputPath}`);
  return manifest;
}

if (require.main === module) {
  generateReleaseManifest();
}

module.exports = { generateReleaseManifest };
