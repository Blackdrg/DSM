# Deploy DSM Coin contracts to BSC Testnet
# Load environment variables from .env.testnet (do NOT commit this file)
$envFile = "C:\Users\mehta\Desktop\DSM\.env.testnet"
if (Test-Path $envFile) {
    Get-Content $envFile | ForEach-Object {
        if ($_ -match "^([A-Za-z_][A-Za-z0-9_]*)=(.*)$") {
            $name = $Matches[1]
            $value = $Matches[2]
            [System.Environment]::SetEnvironmentVariable($name, $value)
        }
    }
} else {
    Write-Error "Environment file .env.testnet not found. Create it with deployment keys before running this script."
    exit 1
}

# Ensure Node version is compatible (use nvm to switch if needed)
# Recommended: Node 18 LTS

Write-Host "Deploying contracts to BSC Testnet (Chain ID 97)..."
# Run Hardhat deployment script
npx hardhat run scripts/deploy-all-testnet.js --network bscTestnet

# After deployment, verify on BscScan (requires API key in .env.testnet: BSCSCAN_API_KEY)
if ($env:BSCSCAN_API_KEY) {
    Write-Host "Verifying contracts on BscScan..."
    npx hardhat run scripts/verify-bscscan.js --network bscTestnet
} else {
    Write-Warning "BSCSCAN_API_KEY not set – skip verification step."
}
