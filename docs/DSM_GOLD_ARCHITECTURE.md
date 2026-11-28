# DSM Gold (DSMG) — Architecture & Smart-Contract Specification

## 1. Overview
DSM Gold (`DSMG`) is a reserve-backed digital gold module built alongside the DSM Coin (`DSM`) ecosystem on BNB Smart Chain. It consists of:
- **Smart-Contract Suite** (`contracts/DSMGold*.sol`)
- **Backend Services & KYC Adapter** (`backend/services/gold.service.ts`, `backend/services/kyc.adapter.ts`)
- **Database Schema** (`frontend/prisma/schema.prisma`)
- **Next.js App Router APIs** (`frontend/app/api/gold/**`, `frontend/app/api/admin/gold/**`)
- **Black & Gold Dashboard** (`frontend/app/gold/**`, `frontend/app/admin/gold/page.tsx`)

---

## 2. Smart-Contract Suite

| Contract | File | Responsibility | Key Roles |
| :--- | :--- | :--- | :--- |
| `DSMGoldAccess` | `contracts/DSMGoldAccess.sol` | Centralized role identifiers (`ISSUER_ROLE`, `RESERVE_UPDATER_ROLE`, `REDEMPTION_ROLE`, `PAUSER_ROLE`) | `DEFAULT_ADMIN_ROLE` |
| `DSMGoldToken` | `contracts/DSMGoldToken.sol` | ERC-20 (`DSMG`, 18 decimals), `whenNotPaused` on mint/burn/transfer (`_update`) | `MINTER_ROLE`, `PAUSER_ROLE` |
| `DSMGoldReserve` | `contracts/DSMGoldReserve.sol` | Tracks verified reserve IDs, total grams, allocated grams, auditor & report URI; pausable | `RESERVE_UPDATER_ROLE`, `DEFAULT_ADMIN_ROLE` |
| `DSMGoldIssuer` | `contracts/DSMGoldIssuer.sol` | Controlled minting enforcing `totalMintedGrams() + grams <= totalVerifiedReserveGrams`; `ReentrancyGuard` | `ISSUER_ROLE`, `DEFAULT_ADMIN_ROLE` |
| `DSMGoldRedemption` | `contracts/DSMGoldRedemption.sol` | Burns user tokens via `burnFrom`, tracks `Pending`/`Processed`/`Failed` requests; `ReentrancyGuard` | `REDEMPTION_ROLE`, `DEFAULT_ADMIN_ROLE` |

### Security Controls
- **Reserve Ceiling**: `DSMGoldIssuer.issue()` reverts with `"Exceeds verified reserve"` if total minted grams would exceed `totalVerifiedReserveGrams`.
- **Invalid/Duplicate Redemption Guard**: `DSMGoldRedemption.markProcessed()` and `markFailed()` validate `r.user != address(0)` and `r.status == Status.Pending`.
- **Emergency Pause**: `DSMGoldToken.pause()` halts minting, burning, and transfers; `DSMGoldReserve.pause()` halts reserve additions/updates.

---

## 3. API Endpoints & Authorization

| Endpoint | Method | Auth / Role | Purpose |
| :--- | :--- | :--- | :--- |
| `/api/gold/dashboard` | `GET` | Wallet Session | User DSMG balance, gold equivalent, reference price, recent activity |
| `/api/gold/reserves` | `GET` | Wallet Session | Verified reserves, gold bar serials, attestations, reconciliations |
| `/api/gold/transactions` | `GET` | Wallet Session | User issuances, redemptions, and transfers |
| `/api/gold/issue` | `POST` | Wallet Session + `admin` | Authorized DSMG issuance (checks recipient KYC + reserve sufficiency) |
| `/api/gold/redeem` | `POST` | Wallet Session + Verified KYC | Submit physical gold redemption request |
| `/api/gold/redemptions` | `GET` | Wallet Session | List user redemption requests and status |
| `/api/gold/kyc/status` | `GET` | Wallet Session | User KYC status, requirements, compliance history |
| `/api/gold/kyc/session` | `POST` | Wallet Session | Start KYC verification session (fail-closed until provider configured) |
| `/api/admin/gold/reserves` | `GET` | Wallet Session + `admin` | Admin reserve, issuance, redemption, and audit log view |
| `/api/admin/gold/reserves/attest` | `POST` | Wallet Session + `admin` | Record reserve and independent auditor attestation |

---

## 4. Fail-Closed KYC & Signer Policy
- `KycService` (`backend/services/kyc.adapter.ts`) fails closed: until `KYC_PROVIDER` and `KYC_API_KEY` are configured and an external provider confirms `"Verified"`, issuance and redemption endpoints return `403`.
- `GoldService.getSigner()` (`backend/services/gold.service.ts`) is restricted to local/testnet development and throws on BNB Mainnet (`chainId === 56`) unless explicitly overridden.
