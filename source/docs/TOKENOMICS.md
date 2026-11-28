# DSM Coin Tokenomics Specification

## Executive Summary
DSM Coin (DSM) is an EVM-compatible BEP-20/ERC-20 community token deployed on the BNB Smart Chain (BSC). DSM features a strictly fixed, capped total supply of **1,000,000,000 DSM** (1 Billion tokens) with 18 decimal places.

There are **zero transfer taxes**, **zero transaction fees**, **no blacklist capabilities**, and **no additional minting privileges**. All tokens are minted at deployment across five verified allocation wallets.

---

## Token Identity & Parameters

| Parameter | Specification |
|---|---|
| **Token Name** | DSM Coin |
| **Token Symbol** | DSM |
| **Blockchain** | BNB Smart Chain (BSC) |
| **Token Standard** | ERC-20 / BEP-20 |
| **Decimals** | 18 |
| **Total Supply** | 1,000,000,000 DSM |
| **Total Supply (Base Units)** | $10^{27}$ (1,000,000,000 $\times 10^{18}$) |
| **Minting** | Fixed at constructor. No subsequent mint function exists. |
| **Transfer Tax** | 0% (Buy 0%, Sell 0%, Transfer 0%) |
| **Admin Privileges** | None. Standard immutable ERC-20 implementation. |

---

## Allocation Breakdown

```
Total Supply: 1,000,000,000 DSM (100%)
├── Public / Community:        450,000,000 DSM (45%)
├── Liquidity Pool:           200,000,000 DSM (20%)
├── Community Rewards:        150,000,000 DSM (15%)
├── Development & Operations: 100,000,000 DSM (10%)
└── Treasury Reserve:         100,000,000 DSM (10%)
```

### Allocation Purpose & Custody Rules

### 1. Public / Community Allocation (45% — 450,000,000 DSM)
- **Objective:** Broad distribution to early supporters, community participants, and ecosystem contributors.
- **Custody:** Community distribution multisig / controlled cold wallet.
- **Release Schedule:** Distributed transparently through community initiatives, public drops, and ecosystem incentives.

### 2. Liquidity Pool Allocation (20% — 200,000,000 DSM)
- **Objective:** Provision of initial and ongoing DEX liquidity (e.g., PancakeSwap v2/v3) paired with BNB.
- **Budget Alignment:** Paired with an initial ₹10,000–₹20,000 liquidity budget.
- **Operational Requirement:** LP tokens must be locked or burned upon creation using verified locking infrastructure (e.g., PinkLock/Team Finance/Uncx).

### 3. Community Rewards (15% — 150,000,000 DSM)
- **Objective:** Reward engagement, active governance participants, content creators, event winners, and community ambassadors.
- **Custody:** Dedicated rewards wallet separate from operational treasury.
- **Distribution Method:** Phased campaigns documented in transparent public registries.

### 4. Development & Operations (10% — 100,000,000 DSM)
- **Objective:** Ongoing protocol maintenance, frontend hosting, infrastructure, external security reviews, API integrations, and developer incentives.
- **Custody:** Core engineering multisig.

### 5. Treasury Reserve (10% — 100,000,000 DSM)
- **Objective:** Long-term project stability, unforeseen emergency reserves, strategic ecosystem partnerships, and future CEX listings.
- **Custody:** Dedicated treasury multisig with time-locked execution where feasible.

---

## Arithmetic & Decimal Scaling Guarantee

In Solidity 0.8.24, arithmetic overflows and underflows revert automatically. The smart contract defines:

```solidity
uint256 public constant TOTAL_SUPPLY_CAP = 1_000_000_000 * 10**18;
uint256 public constant ALLOCATION_PUBLIC = 450_000_000 * 10**18;
uint256 public constant ALLOCATION_LIQUIDITY = 200_000_000 * 10**18;
uint256 public constant ALLOCATION_REWARDS = 150_000_000 * 10**18;
uint256 public constant ALLOCATION_DEVELOPMENT = 100_000_000 * 10**18;
uint256 public constant ALLOCATION_TREASURY = 100_000_000 * 10**18;
```

Sum check:
$$\sum \text{Allocations} = 450\text{M} + 200\text{M} + 150\text{M} + 100\text{M} + 100\text{M} = 1,000\text{M} = 1,000,000,000 \text{ DSM}$$

Zero token loss, zero unallocated supply, and 100% deterministic initial state.
