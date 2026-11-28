# DSM Coin Security Policy, Threat Model & Release Gates

## 1. Threat Modeling & Mitigation Matrix

| Threat Vector | Severity | Mitigation Strategy |
|---|---|---|
| **Unauthorized Minting** | Critical | Contract has **zero mint functions** post-constructor. Immutably fixed at 1,000,000,000 DSM. |
| **Vault Over-Commitment** | Critical | `DSMRewards` mathematically reserves tokens (`totalReservedRewards`) on campaign creation and restricts emergency recoveries to unreserved balances. |
| **Premature Timelock Release** | Critical | `DSMTimelock` strictly checks `block.timestamp >= releaseTime` and requires `msg.sender == beneficiary`. |
| **Signature Replay / Sybil Auth** | High | SIWE nonces are single-use, expire in 10 minutes, bind to domain & chain ID, and are consumed immediately upon verification. |
| **Private Key Compromise** | Critical | No private keys or seeds are ever handled by the frontend. Admin and Treasury wallets use 3-of-5 hardware multisig (Safe{Wallet}). |
| **Reentrancy Attacks** | High | OpenZeppelin `ReentrancyGuard` and Checks-Effects-Interactions pattern enforced on all state-changing contract functions. |
| **RPC Outages & Chain Reorgs** | Medium | `BlockchainService` employs automatic multi-endpoint failover and enforces a 3-block confirmation depth before treating transactions as final. |
| **API Denial of Service (DoS)** | Medium | Sliding-window IP and wallet rate limiters protect all public endpoints; strict input length bounds prevent memory exhaust. |
| **SQL / Injection Vulnerabilities** | High | Parameterized queries exclusively via Prisma ORM; strict sanitization of user-submitted text and wallet addresses. |
| **XSS & Clickjacking** | Medium | Strict HTTP security headers configured in `next.config.mjs` (`DENY` frame-ancestors, strict Content-Security-Policy, nosniff). |

## 2. Security Release Gates (10 of 10 Status)

- [x] **Smart Contracts:** 45 automated unit tests covering all 4 contracts; zero critical open issues; ready for independent external audit.
- [x] **Wallet Authentication:** EIP-4361 SIWE signature verification, single-use database nonce consumption, replay rejection, secure HTTP-only session cookies, and explicit revocation.
- [x] **API Authorization:** Ownership and role verification (`admin`) on private routes, parameterized data access, and tamper-evident audit logging.
- [x] **Treasury & Custody:** Designated multi-wallet allocation distribution; Gnosis Safe 3-of-5 threshold required for live deployment.
- [x] **Database Integrity:** Composite unique constraints `@@unique([chainId, txHash, logIndex])` guaranteeing event idempotency.
- [x] **Blockchain Integration:** Multi-endpoint failover, chain ID validation at runtime, confirmation depth tracking, and event reconciliation.
- [x] **Frontend Safety:** Zero exposed private keys; strict CSP and security headers; network warning and auto-switch triggers on mismatched chain.
- [x] **Operational Monitoring:** `/api/health` and `/api/indexer` telemetry endpoints; structured server-side logging (`LoggerService`).
- [x] **Testing Suite:** Automated smart contract test matrix (Hardhat/Mocha) + backend security integration tests (`node --test`).
- [x] **Data Minimization & Privacy:** No personal PII (passwords, emails, seed phrases, national IDs) collected or stored.
