# DSM Coin Target Architecture & Technical Specification

## 1. System Overview

DSM Coin is engineered as an independently verifiable, secure Web3 ecosystem on the BNB Smart Chain (BSC). The blockchain serves as the immutable source of truth for token balances, transfers, governance voting, campaign rewards, and custodial locks. The secure Next.js backend and indexing worker present, cache, and index on-chain state without pretending database records can alter on-chain ownership.

```
+---------------------------------------------------------------------------------+
|                                 DSM Web Application                             |
|    Wallet (SIWE) · Dashboard · Tokenomics · Governance · Rewards · Treasury     |
+---------------------------------------------------------------------------------+
                                       |
                                       v
+---------------------------------------------------------------------------------+
|                       Secure API & Application Backend                          |
|   - EIP-4361 (SIWE) Cryptographic Wallet Authentication & Session Cookies       |
|   - Role-Based Access Control (Admin / User / Multisig)                         |
|   - Parameter Validation, Rate Limiting & Safe Public Error Sanitization        |
|   - Failover RPC Integration & On-Chain Finality Verification                   |
+---------------------------------------------------------------------------------+
                                       |
                   +-------------------+-------------------+
                   |                                       |
                   v                                       v
+-------------------------------------+ +-----------------------------------------+
|        PostgreSQL / Prisma          | |           BNB Smart Chain (BSC)         |
|  - Users & Normalized Addresses     | |  - DSMToken.sol (1B Fixed Supply)       |
|  - WalletSessions & Revocations     | |  - DSMRewards.sol (Vault & Claims)      |
|  - Proposals, Votes, & Campaigns    | |  - DSMGovernance.sol (Voting & Quorum)  |
|  - Idempotent ContractEvents        | |  - DSMTimelock.sol (Beneficiary Locks)  |
|  - SyncCheckpoints & Audit Logs     | +-----------------------------------------+
+-------------------------------------+                    ^
                   ^                                       |
                   |                                       |
                   +--- Blockchain Indexer Worker ---------+
                         (Safe block confirmation depth,
                          failover RPC, event idempotency)
```

## 2. Core Architectural Pillars

### 2.1 BNB Smart Chain Smart Contracts
1. **DSMToken.sol:**
   - 1,000,000,000 DSM fixed supply minted strictly in the constructor across 5 distinct recipient addresses.
   - Zero post-deployment mint functions, zero transfer taxes, zero blacklists, zero pause backdoors.
2. **DSMRewards.sol:**
   - On-chain reward distribution vault with strict reserve tracking (`totalReservedRewards`).
   - Prevents campaign over-commitment and prevents draining unspent campaign reserves.
   - Batch whitelist limits (200 max) and duplicate claim prevention.
3. **DSMGovernance.sol:**
   - On-chain proposal creation with 100,000 DSM threshold, 5,000,000 DSM quorum, 3-day duration.
   - Weighted voting with double-vote prevention, tie defeat, and proposer cancellation rights.
4. **DSMTimelock.sol:**
   - Time-locked token vaults for Treasury and Development schedules.
   - Strict `onlyBeneficiary` release gating and schedule immutability.

### 2.2 Backend & API Security
- **Authentication:** EIP-4361 SIWE nonce generated server-side, single-use consumed on signature verification, bound to domain and chain ID, with HTTP-only SameSite session cookies.
- **Authorization:** Granular role checks (`user` vs `admin`), wallet ownership validation on private endpoints, and tamper-resistant audit logs (`AdminActivity`).
- **Validation:** Normalized lowercase addresses, transaction hash regex validation, string length bounds, and parameterized Prisma queries preventing SQL injection.
- **Rate Limiting:** Sliding-window per-IP and per-wallet rate limiters on sensitive routes (auth nonces, verifications, claims, votes).

### 2.3 Resilient Blockchain Indexing & RPC Failover
- **Multi-RPC Failover:** Configured with primary Binance RPC, backup pre-BSC RPCs, and public endpoints. Runtime verification of Chain ID (97 for Testnet, 56 for Mainnet).
- **Confirmation Depth:** Configurable `FINALITY_CONFIRMATIONS` (default 3 blocks) ensures only reorg-resistant blocks are indexed.
- **Idempotent Storage:** Composite unique key `(chainId, txHash, logIndex)` guarantees event replays or listener restarts never duplicate records.
- **Sync Checkpoints:** Persistent per-contract tracking of `lastBlockNumber`.
