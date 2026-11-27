# DSM Coin Emergency Off-Chain Service Quarantine Procedures

## 1. Philosophical Baseline
The DSM Token contract on BNB Smart Chain is decentralized and immutable. Neither the DSM team nor any single actor possesses a "kill-switch" or "pause" button on the token contract itself.

However, off-chain backend services (API routes, reward disbursement claim indexing, off-chain proposal submissions) **can and must be quarantined** in the event of an active exploit or backend vulnerability.

## 2. Emergency Operational Playbook

### Step 1: Pausing Reward Campaign Claims
In `DSMRewards.sol`, the admin multisig can immediately deactivate any active campaign to prevent malicious or sybil claims:
```solidity
// Call setCampaignStatus with active = false
dsmRewards.setCampaignStatus(campaignId, false);
```
Simultaneously, disable claims in the database backend by setting campaign status:
```sql
UPDATE "RewardCampaign" SET active = false WHERE "campaignId" = <campaignId>;
```

### Step 2: Off-Chain API Quarantine Mode
If an application-level vulnerability is identified in Next.js backend API routes:
1. Set maintenance environment variable:
   ```env
   MAINTENANCE_MODE=true
   ```
2. Or pause API ingress at cloud load balancer / Cloudflare level to return `503 Service Temporarily Unavailable` with security advisory headers.
3. The decentralized blockchain continues processing token transfers independently on BSC.

### Step 3: Blockchain Listener & Indexer Halt
If indexer data corruption occurs due to an untrusted RPC response:
1. Terminate background indexer process:
   ```bash
   pkill -f "blockchain-listener"
   ```
2. Re-verify chain finality and RPC provider health using fallback endpoints.
3. Reset `SyncCheckpoint` table to the last verified safe block height.
4. Restart indexer worker.
