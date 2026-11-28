# DSM Coin (DSM)

**BNB Smart Chain Community Token & Ecosystem**

[![Solidity](https://img.shields.io/badge/Solidity-0.8.24-363636?logo=solidity)](https://soliditylang.org/)
[![Network](https://img.shields.io/badge/Network-BNB%20Smart%20Chain-F0B90B?logo=binance)](https://binance.org)
[![Standard](https://img.shields.io/badge/Standard-BEP--20%20%2F%20ERC--20-gold)](https://ethereum.org/en/developers/docs/standards/tokens/erc-20/)
[![Tests](https://img.shields.io/badge/Tests-16%2F16%20Passing-brightgreen)]()

---

## Overview

DSM Coin is a community-driven digital token on BNB Smart Chain. It features a fixed total supply of **1,000,000,000 DSM** with 18 decimals, zero transfer taxes, transparent tokenomics, no hidden admin controls, and an accompanying Next.js 14 Web3 application designed with a Black & Gold aesthetic.

---

## Token Details

- **Token Name:** DSM Coin
- **Token Symbol:** DSM
- **Blockchain:** BNB Smart Chain (BSC)
- **Token Decimals:** 18
- **Total Supply:** 1,000,000,000 DSM ($10^{27}$ base units)
- **Minting Mechanism:** Fixed at constructor (no additional mint function)
- **Transfer Tax:** 0%

---

## Tokenomics Distribution

| Allocation | Share | DSM Amount | Base Units ($10^{18}$) |
|---|---:|---:|---:|
| **Public / Community** | 45% | 450,000,000 DSM | $450,000,000 \times 10^{18}$ |
| **Liquidity Pool** | 20% | 200,000,000 DSM | $200,000,000 \times 10^{18}$ |
| **Community Rewards** | 15% | 150,000,000 DSM | $150,000,000 \times 10^{18}$ |
| **Development & Ops** | 10% | 100,000,000 DSM | $100,000,000 \times 10^{18}$ |
| **Treasury Reserve** | 10% | 100,000,000 DSM | $100,000,000 \times 10^{18}$ |
| **Total** | **100%** | **1,000,000,000 DSM** | **$10^{27}$** |

---

## Project Structure

```text
DSM-Project/
├── contracts/
│   └── DSMToken.sol           # Solidity 0.8.24 OpenZeppelin ERC-20 contract
├── scripts/
│   └── deploy-testnet.js      # BNB Smart Chain Testnet deployment script
├── test/
│   └── DSMToken.test.js       # SC-01 through SC-16 Hardhat Chai unit tests
├── deployments/
│   └── bscTestnet.json        # Testnet deployment registry & verification log
├── docs/
│   ├── TOKENOMICS.md          # Full tokenomics breakdown & custodial rules
│   ├── ARCHITECTURE.md        # Technical architecture & Web3 pipeline
│   ├── SECURITY.md            # Security engineering & key management
│   ├── LEGAL_AND_RISK.md      # Legal disclaimer & Indian tax/VDA guidance
│   ├── LAUNCH_CHECKLIST.md    # Multi-stage launch verification checklist
│   └── PROJECT_DECISIONS.md   # Architectural Decision Records (ADRs)
├── frontend/                  # Next.js 14 Black & Gold Web3 frontend
├── hardhat.config.js          # Hardhat configuration (BSC Testnet, solc 0.8.24)
├── .env.example               # Template environment configuration
└── README.md                  # Project documentation
```

---

## Getting Started

### 1. Smart Contract Development

```bash
# Install dependencies
npm install

# Compile contracts
npm run compile

# Run test suite (SC-01 to SC-16)
npm test

# Deploy to BSC Testnet (requires .env configuration)
npm run deploy:testnet
```

### 2. Frontend Development

```bash
cd frontend
npm install
npm run dev
# Open http://localhost:3000
```

## 4️⃣ Development Workflow for DSM‑Gold

### Migration & Prisma

1. **Apply the DSM‑Gold migration**

   ```bash
   npx prisma migrate dev --name add-dsmg-models   # creates migration and updates db
   npx prisma generate                               # regenerates client
   ```

   The migration adds the following tables:

   - `GoldReserve`
   - `GoldBar`
   - `ReserveAttestation`
   - `GoldDeposit`
   - `DSMGIssuance`
   - `DSMGRedemption`
   - `CustomerKYC`
   - `ReserveReconciliation`
   - `ComplianceEvent`

2. **Reset the dev DB (only for local work)**

   ```bash
   PRISMA_USER_CONSENT_FOR_DANGEROUS_AI_ACTION=yes \
     npx prisma migrate reset --force
   ```

   > **⚠️** This drops `dev.db` and reapplies all migrations. Never run against a production database.

### GoldService – dev‑only signer

`backend/services/gold.service.ts` provides a simple helper used by the backend during development:

```ts
import { GoldService } from "./services/gold.service";

const signer = GoldService.getSigner(); // throws if PRIVATE_KEY missing
```

- Set a test private key in `.env`:

  ```env
  PRIVATE_KEY=0xYOUR_TEST_PRIVATE_KEY
  INFURA_URL=http://127.0.0.1:8545   # optional, defaults to local Hardhat node
  ```

- **Production note:** Replace `GoldService.getSigner()` with a secure signing service (HSM, Vault, etc.). The method is deliberately guarded to fail when `PRIVATE_KEY` is absent.

### Running the full suite

```bash
# Compile contracts
npx hardhat compile

# Execute Solidity unit/integration tests
npx hardhat test

# Run the JavaScript/TypeScript test suite (includes GoldService)
npm test

# Build the Next.js frontend
cd frontend && npm run build && cd ..
```

All steps should pass on a fresh clone with the migration applied.
