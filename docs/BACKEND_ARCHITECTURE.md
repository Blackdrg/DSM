# DSM Coin ($DSM) — Backend & Database Architecture Specification

## 1. Executive Summary

This document specifies the complete backend architecture, database schema, authentication flow, blockchain listener, and API service design for the DSM Coin ecosystem.

The backend is built as a hybrid architecture combining:
- **Next.js 14 Route Handlers (Edge & Node.js Runtimes):** High-performance, type-safe API endpoints located in `frontend/app/api/`.
- **Modular Business Logic Services:** Encapsulated in `backend/services/` for wallet authentication, proposal management, rewards validation, and blockchain verification.
- **Database Layer (Prisma ORM):** 10 structured entities indexing off-chain metadata, nonces, user profiles, proposal records, and audit logs.
- **Event Listener Worker:** Standalone service in `backend/workers/blockchain-listener.ts` monitoring real-time BSC smart contract events.

---

## 2. High-Level Architecture Diagram

```
+---------------------------------------------------------------------------------+
|                                Next.js Frontend                                 |
|  - Wallet Connection (MetaMask, Trust, Binance Web3 Wallet)                     |
|  - SIWE (EIP-4361) Signature Dispatch                                           |
|  - Live Governance, Treasury, Faucet & Telemetry Dashboards                    |
+---------------------------------------------------------------------------------+
                                       |
                                       | HTTPS (JSON-RPC / REST)
                                       v
+---------------------------------------------------------------------------------+
|                       Next.js 14 API Layer & Rate Limiting                      |
|  - POST /api/auth/nonce       -> Cryptographic Nonce Generation                 |
|  - POST /api/auth/verify      -> Signature Verification & Session Issuance     |
|  - GET/POST /api/proposals    -> Proposal Queries & Authenticated Creation      |
|  - GET /api/rewards           -> Active Campaign Registry                       |
|  - GET /api/transactions      -> BSC On-Chain Confirmation Checker             |
|  - GET /api/analytics         -> Aggregated Circulating, Locked & Gov Metrics   |
+---------------------------------------------------------------------------------+
           |                                                      |
           v                                                      v
+-----------------------+                             +-----------------------+
|   Backend Services    |                             |  Database Layer (ORM) |
| - WalletService       |                             | - Prisma ORM          |
| - ProposalService     |                             | - PostgreSQL / SQLite |
| - BlockchainService   |                             | - 10 Relational Tables|
+-----------------------+                             +-----------------------+
           |                                                      ^
           v                                                      |
+------------------------------------+                            |
|        BNB Smart Chain (BSC)       |                            |
| - DSMToken.sol (ERC-20)            |                            |
| - DSMRewards.sol (Campaigns)       |                            |
| - DSMGovernance.sol (Voting)       |                            |
| - DSMTimelock.sol (Vesting Vault)  |                            |
+------------------------------------+                            |
           |                                                      |
           v                                                      |
+-----------------------------------------------------------------+
|          Background Blockchain Listener Worker                  |
|  - Watches 'Transfer', 'RewardClaimed', 'VoteCast', 'LockCreated'|
|  - Normalizes and indexes events into database cache            |
+-----------------------------------------------------------------+
```

---

## 3. Database Schema (Prisma ORM)

Located at: [`frontend/prisma/schema.prisma`](file:///c:/Users/mehta/Desktop/DSM/frontend/prisma/schema.prisma)

### Entity Catalog

| Table Name | Core Fields | Primary Role |
|---|---|---|
| **`User`** | `id`, `address`, `displayName`, `role`, `createdAt` | Wallet address registry and user roles (`user`, `moderator`, `admin`). |
| **`WalletSession`** | `id`, `address`, `nonce`, `sessionToken`, `expiresAt` | SIWE cryptographic authentication nonces and active session tokens. |
| **`Proposal`** | `id`, `proposalId`, `title`, `category`, `status`, `votesFor`, `votesAgainst`, `quorumNeeded` | Advisory and on-chain proposal metadata and tally tracking. |
| **`Vote`** | `id`, `proposalId`, `voterAddress`, `choice`, `weight`, `signature`, `txHash` | Immutable voting records and user choices. |
| **`RewardCampaign`**| `id`, `campaignId`, `title`, `rewardPerClaim`, `totalPool`, `claimedCount`, `maxClaims` | Community incentive campaigns and pool limits. |
| **`RewardClaim`** | `id`, `campaignId`, `recipientAddress`, `amount`, `txHash`, `status` | Records user claims, prevents sybils, and tracks transaction hashes. |
| **`Transaction`** | `id`, `hash`, `fromAddress`, `toAddress`, `value`, `method`, `status`, `blockNumber` | On-chain transaction confirmation cache. |
| **`ContractEvent`** | `id`, `contractAddress`, `eventName`, `blockNumber`, `txHash`, `parametersJson` | Indexed blockchain event log. |
| **`Notification`** | `id`, `userAddress`, `title`, `message`, `type`, `read` | In-app user notifications for votes, drops, and campaigns. |
| **`AdminActivity`** | `id`, `adminAddress`, `action`, `detailsJson`, `ipAddress` | Administrative audit trail for compliance and moderation. |

---

## 4. Wallet Authentication Flow (EIP-4361 / SIWE)

The backend never handles, requests, or stores private keys or passwords. Authentication relies strictly on asymmetric cryptography:

```
User Browser Wallet                                   DSM Backend API
      |                                                     |
      |  1. Request Nonce (POST /api/auth/nonce)            |
      |---------------------------------------------------->|
      |                                                     | Generate 128-bit Nonce
      |  2. Returns { nonce, message, expiresAt }          | Store with 10m TTL
      |<----------------------------------------------------|
      |                                                     |
      |  3. User signs message in MetaMask (personal_sign)  |
      |                                                     |
      |  4. Submit Signature (POST /api/auth/verify)        |
      |---------------------------------------------------->|
      |                                                     | Recover Signer Address
      |                                                     | Verify Signer === Address
      |  5. Returns { sessionToken, address }              | Issue 24h Session Bearer
      |<----------------------------------------------------|
```

---

## 5. Background Blockchain Listener Worker

Located at: [`backend/workers/blockchain-listener.ts`](file:///c:/Users/mehta/Desktop/DSM/backend/workers/blockchain-listener.ts)

**Responsibilities:**
- Establishes a persistent JSON-RPC websocket/HTTP connection to the BSC node.
- Listens to contract events:
  - `Transfer(address,address,uint256)`
  - `Approval(address,address,uint256)`
  - `InitialAllocationsDistributed(...)`
  - `RewardClaimed(uint256,address,uint256)`
  - `VoteCast(address,uint256,uint8,uint256)`
  - `LockCreated(uint256,address,uint256,uint256)`
- Translates raw blockchain log events into database cache entries, eliminating repeated RPC calls.

---

## 6. Rate Limiting & API Security

Located at: [`backend/middleware/rate-limit.ts`](file:///c:/Users/mehta/Desktop/DSM/backend/middleware/rate-limit.ts)

- **Sliding Window Rate Limiter:** Protects public API endpoints from denial-of-service and brute force abuse.
- **Default Limit:** 60 requests per minute per IP address (30 requests per minute on authentication endpoints).
- **HTTP 429:** Returns `Retry-After` reset headers when limits are reached.
