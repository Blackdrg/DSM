# DSM Coin Incident Response & Key-Compromise Procedures

## 1. Objective & Scope
This incident response plan outlines the operational procedures for detecting, containing, mitigating, and documenting security incidents within the DSM Coin Web3 ecosystem.

## 2. Key-Compromise Procedures

### 2.1 Distinction: Immutable Token vs Off-Chain Systems
- **DSMToken.sol:** Once deployed, the ERC-20 contract is immutable. It has **no owner**, **no pause mechanism**, **no blacklist**, and **no admin mint**. If an individual user or allocation recipient wallet is compromised, the smart contract cannot revert transactions or freeze tokens.
- **DSMRewards.sol & DSMTimelock.sol:** Admin/owner functions are gated. For production, these must be governed exclusively by multi-signature vaults (Gnosis Safe 3-of-5 threshold) with hardware keys (Ledger/Trezor).

### 2.2 Compromise of an Allocation Recipient Wallet
If an initial allocation wallet (e.g. Development or Treasury allocation) is compromised:
1. **Immediate Notification:** Issue high-priority alert across official channels (Telegram, X/Twitter, and Status page).
2. **Revoke Pending Allowances:** Execute revocation transactions for any active token approvals granted to DeFi contracts or routers from the compromised address.
3. **Quarantine Off-Chain Subsystems:** If the compromised wallet is used as an administrator in the database (`User.role = "admin"`), immediately revoke admin permissions via database CLI:
   ```sql
   UPDATE "User" SET role = 'user' WHERE address = '<compromised_address_lowercase>';
   UPDATE "WalletSession" SET "revokedAt" = NOW() WHERE address = '<compromised_address_lowercase>';
   ```
4. **Community Transparency:** Publish an Incident Post-Mortem within 24 hours disclosing the scope, impacted allocation, and steps taken.

### 2.3 Compromise of Database or Cloud Infrastructure
1. **Rotate Credentials:** Immediately rotate all database passwords, RPC provider API keys, and deployment credentials.
2. **Session Evacuation:** Revoke all active sessions globally:
   ```sql
   UPDATE "WalletSession" SET "revokedAt" = NOW() WHERE "revokedAt" IS NULL;
   ```
3. **Audit Log Inspection:** Query `AdminActivity` table for unexpected admin actions:
   ```sql
   SELECT * FROM "AdminActivity" ORDER BY "createdAt" DESC LIMIT 50;
   ```

## 3. Communication Severity Matrix
- **Severity P1 (Critical):** Exploit detected in connected smart contracts or admin multisig compromise. Action: Issue urgent public notice, pause off-chain backend reward disbursements, publish official advisories.
- **Severity P2 (High):** API or Database outage, RPC node failure. Action: Failover to backup RPC endpoints, trigger fallback database replicas.
- **Severity P3 (Medium):** Phishing impersonator or fake community channel detected. Action: File domain registrar abuse reports, broadcast community alert on `/report-scam`.
