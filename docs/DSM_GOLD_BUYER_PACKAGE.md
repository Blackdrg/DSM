# DSM Coin + DSM Gold — Buyer Package & Takeover Guide

## 1. Repository Contents
- `contracts/`: Solidity smart contracts for both DSM Coin (`DSMToken`, `DSMRewards`, `DSMGovernance`, `DSMTimelock`) and DSM Gold (`DSMGoldAccess`, `DSMGoldToken`, `DSMGoldReserve`, `DSMGoldIssuer`, `DSMGoldRedemption`).
- `backend/services/`: `gold.service.ts`, `kyc.adapter.ts`, and core DSM backend services.
- `frontend/`: Next.js 14 App Router application, Prisma 7 (`@prisma/adapter-libsql`) schema & migrations, API routes, and DSM Gold dashboard (`/gold`, `/gold/reserves`, `/gold/transactions`, `/gold/redeem`, `/gold/verification`, `/admin/gold`).
- `test/`: Hardhat smart-contract unit, invariant, and security tests (61 passing tests).
- `frontend/tests/`: Backend security & Gold persistence tests (`backend-security.test.mjs`, `gold-security.test.mjs`).
- `scripts/`: Deployment, lifecycle simulation, secrets audit, and verification scripts.
- `docs/`: Technical architecture, security audit guides, legal/VDA compliance templates, and operational runbooks.

---

## 2. Local Installation & Verification

### Prerequisites
- Node.js 20+ (LTS recommended for Hardhat)
- npm

### Setup & Verification Commands
```powershell
# 1. Install root & frontend dependencies
npm install
cd frontend && npm install && cd ..

# 2. Validate & generate Prisma client
npx prisma migrate status
npx prisma validate
npx prisma generate

# 3. Compile & run all 61 smart-contract tests
npx hardhat compile
npx hardhat test

# 4. Run frontend & Gold security tests + production build
cd frontend
node --test tests/backend-security.test.mjs
node --test tests/gold-security.test.mjs
npm run build
cd ..

# 5. Run automated secrets audit
npm run audit:secrets
```

---

## 3. BNB Smart Chain Testnet Deployment (Chain ID 97)
1. Set a funded testnet `PRIVATE_KEY` and `BSC_TESTNET_RPC_URL` in `.env`.
2. Verify deployer tBNB balance (recommended `0.05–0.1 tBNB`).
3. Deploy all 5 DSM Gold contracts:
   ```powershell
   npx hardhat run scripts/deploy-gold-testnet.js --network bscTestnet
   ```
4. Deployment addresses and transaction hashes are written to `deployments/gold-bscTestnet.json`.

---

## 4. Production & Commercial Readiness Disclosures (Phases 6 & 7)
Before launching `DSMG` to end users or marketing it as gold-backed, the acquiring team must complete:
1. **Production Infrastructure (Phase 6)**: Managed PostgreSQL, KMS/HSM/Multisig signing (replacing `GoldService.getSigner()`), Redis/persistent rate limiting, RPC failover, and automated backups.
2. **Physical Custody & Legal Readiness (Phase 7)**: Appoint a licensed bullion custodian and independent auditor, integrate a live KYC/AML provider (`KYC_PROVIDER`, `KYC_API_KEY`, `KYC_WEBHOOK_SECRET`), and obtain jurisdiction-specific legal/regulatory sign-off.
