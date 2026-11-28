# DSM Coin Launch Checklist & Verification Gate

## Phase 1: Smart Contract Validation (Local & Testnet)
- [x] Solidity compiler version locked to `0.8.24`.
- [x] OpenZeppelin Contracts pinned to `v5.0.2`.
- [x] Hardhat build artifacts generated cleanly with zero compiler warnings.
- [x] 16/16 Unit tests (SC-01 to SC-16) pass in automated test runs.
- [x] Supply arithmetic verified ($1,000,000,000 \times 10^{18}$ base units).
- [x] Constructor reverts on zero recipient address.
- [x] Constructor reverts on duplicate recipient addresses.
- [x] Deployed and verified on BNB Smart Chain Testnet (Chain ID 97).

## Phase 2: Security & Operational Readiness
- [x] `.env` excluded from version control (`.gitignore` verified).
- [ ] Multisig addresses created for Treasury & Development reserves.
- [ ] Independent third-party security audit completed.
- [ ] Deployment record generated and checked in to `deployments/`.

## Phase 3: Frontend & Web3 Verification
- [ ] Next.js 14 frontend builds without TypeScript or ESLint errors.
- [ ] Black & Gold branding implemented with responsive mobile/desktop layouts.
- [ ] Wallet connection tested with MetaMask / injected Web3 providers.
- [ ] Network mismatch modal/banner alerts on non-BSC networks.
- [ ] Real-time DSM balance query validated via Ethers.js v6.
- [ ] Tokenomics interactive breakdown matches smart contract allocations.

## Phase 4: Production Launch Gate (Explicit Approval Required)
- [ ] Final budget approval (Liquidity: ₹10,000–₹20,000; Setup/Ops: ₹25,000–₹1,00,000).
- [ ] Production recipient wallets confirmed and verified.
- [ ] LP lock mechanism chosen and tested.
- [ ] Official announcement channels live and secured (X, Telegram).
