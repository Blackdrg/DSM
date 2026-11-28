-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "address" TEXT NOT NULL,
    "displayName" TEXT,
    "role" TEXT NOT NULL DEFAULT 'user',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "WalletSession" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "address" TEXT NOT NULL,
    "nonce" TEXT NOT NULL,
    "message" TEXT,
    "sessionToken" TEXT,
    "expiresAt" DATETIME NOT NULL,
    "revokedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "WalletSession_address_fkey" FOREIGN KEY ("address") REFERENCES "User" ("address") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Proposal" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "proposalId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "author" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Active',
    "votesFor" TEXT NOT NULL DEFAULT '0',
    "votesAgainst" TEXT NOT NULL DEFAULT '0',
    "quorumNeeded" TEXT NOT NULL DEFAULT '5000000000000000000000000',
    "onChain" BOOLEAN NOT NULL DEFAULT false,
    "txHash" TEXT,
    "deadline" DATETIME NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Proposal_author_fkey" FOREIGN KEY ("author") REFERENCES "User" ("address") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Vote" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "proposalId" TEXT NOT NULL,
    "voterAddress" TEXT NOT NULL,
    "choice" TEXT NOT NULL,
    "weight" TEXT NOT NULL,
    "signature" TEXT,
    "txHash" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Vote_proposalId_fkey" FOREIGN KEY ("proposalId") REFERENCES "Proposal" ("proposalId") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Vote_voterAddress_fkey" FOREIGN KEY ("voterAddress") REFERENCES "User" ("address") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "RewardCampaign" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "campaignId" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "rewardPerClaim" TEXT NOT NULL,
    "totalPool" TEXT NOT NULL,
    "claimedCount" INTEGER NOT NULL DEFAULT 0,
    "maxClaims" INTEGER NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "deadline" DATETIME NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "RewardClaim" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "campaignId" INTEGER NOT NULL,
    "recipientAddress" TEXT NOT NULL,
    "amount" TEXT NOT NULL,
    "txHash" TEXT,
    "status" TEXT NOT NULL DEFAULT 'Pending',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "RewardClaim_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "RewardCampaign" ("campaignId") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "RewardClaim_recipientAddress_fkey" FOREIGN KEY ("recipientAddress") REFERENCES "User" ("address") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Transaction" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hash" TEXT NOT NULL,
    "fromAddress" TEXT NOT NULL,
    "toAddress" TEXT NOT NULL,
    "value" TEXT NOT NULL DEFAULT '0',
    "method" TEXT,
    "blockNumber" INTEGER,
    "status" TEXT NOT NULL DEFAULT 'Pending',
    "chainId" INTEGER NOT NULL DEFAULT 97,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "ContractEvent" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "chainId" INTEGER NOT NULL DEFAULT 97,
    "contractAddress" TEXT NOT NULL,
    "eventName" TEXT NOT NULL,
    "blockNumber" INTEGER NOT NULL,
    "blockHash" TEXT,
    "txHash" TEXT NOT NULL,
    "transactionIndex" INTEGER NOT NULL DEFAULT 0,
    "logIndex" INTEGER NOT NULL DEFAULT 0,
    "confirmed" BOOLEAN NOT NULL DEFAULT false,
    "parametersJson" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "SyncCheckpoint" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "contractAddress" TEXT NOT NULL,
    "chainId" INTEGER NOT NULL DEFAULT 97,
    "lastBlockNumber" INTEGER NOT NULL,
    "lastBlockHash" TEXT,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Notification" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userAddress" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'info',
    "read" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Notification_userAddress_fkey" FOREIGN KEY ("userAddress") REFERENCES "User" ("address") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AdminActivity" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "adminAddress" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "detailsJson" TEXT,
    "ipAddress" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "GoldReserve" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "quantityGrams" REAL NOT NULL,
    "purityPct" REAL NOT NULL,
    "custodian" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "GoldBar" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "serialNumber" TEXT NOT NULL,
    "weightGrams" REAL NOT NULL,
    "assayPct" REAL NOT NULL,
    "custodian" TEXT NOT NULL,
    "acquiredAt" DATETIME NOT NULL,
    "depositId" INTEGER
);

-- CreateTable
CREATE TABLE "ReserveAttestation" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "reserveId" INTEGER NOT NULL,
    "auditor" TEXT NOT NULL,
    "reportUrl" TEXT,
    "verifiedAt" DATETIME NOT NULL,
    "signature" BLOB,
    CONSTRAINT "ReserveAttestation_reserveId_fkey" FOREIGN KEY ("reserveId") REFERENCES "GoldReserve" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "GoldDeposit" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "userId" TEXT NOT NULL,
    "goldBarId" INTEGER NOT NULL,
    "depositTxHash" TEXT,
    "confirmed" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "GoldDeposit_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "GoldDeposit_goldBarId_fkey" FOREIGN KEY ("goldBarId") REFERENCES "GoldBar" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "DSMGIssuance" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "userId" TEXT NOT NULL,
    "amountGrams" REAL NOT NULL,
    "tokenAmount" BIGINT NOT NULL,
    "issuerTxHash" TEXT,
    "approvedBy" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "DSMGIssuance_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "DSMGRedemption" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "userId" TEXT NOT NULL,
    "tokenAmount" BIGINT NOT NULL,
    "requestedGrams" REAL NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Pending',
    "processedTxHash" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "DSMGRedemption_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "CustomerKYC" (
    "userId" TEXT NOT NULL PRIMARY KEY,
    "provider" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "verificationId" TEXT,
    "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CustomerKYC_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ReserveReconciliation" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "reserveId" INTEGER NOT NULL,
    "totalIssuedGrams" REAL,
    "totalPendingRedemptionGrams" REAL,
    "reconciliationDate" DATETIME NOT NULL,
    "notes" TEXT,
    "userId" TEXT NOT NULL,
    CONSTRAINT "ReserveReconciliation_reserveId_fkey" FOREIGN KEY ("reserveId") REFERENCES "GoldReserve" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "ReserveReconciliation_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ComplianceEvent" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "eventType" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "userId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ComplianceEvent_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "User_address_key" ON "User"("address");

-- CreateIndex
CREATE INDEX "User_address_idx" ON "User"("address");

-- CreateIndex
CREATE UNIQUE INDEX "WalletSession_sessionToken_key" ON "WalletSession"("sessionToken");

-- CreateIndex
CREATE INDEX "WalletSession_address_idx" ON "WalletSession"("address");

-- CreateIndex
CREATE INDEX "WalletSession_nonce_idx" ON "WalletSession"("nonce");

-- CreateIndex
CREATE UNIQUE INDEX "Proposal_proposalId_key" ON "Proposal"("proposalId");

-- CreateIndex
CREATE INDEX "Proposal_status_idx" ON "Proposal"("status");

-- CreateIndex
CREATE INDEX "Proposal_category_idx" ON "Proposal"("category");

-- CreateIndex
CREATE INDEX "Proposal_author_idx" ON "Proposal"("author");

-- CreateIndex
CREATE INDEX "Vote_proposalId_idx" ON "Vote"("proposalId");

-- CreateIndex
CREATE INDEX "Vote_voterAddress_idx" ON "Vote"("voterAddress");

-- CreateIndex
CREATE UNIQUE INDEX "Vote_proposalId_voterAddress_key" ON "Vote"("proposalId", "voterAddress");

-- CreateIndex
CREATE UNIQUE INDEX "RewardCampaign_campaignId_key" ON "RewardCampaign"("campaignId");

-- CreateIndex
CREATE INDEX "RewardCampaign_active_idx" ON "RewardCampaign"("active");

-- CreateIndex
CREATE INDEX "RewardClaim_recipientAddress_idx" ON "RewardClaim"("recipientAddress");

-- CreateIndex
CREATE UNIQUE INDEX "RewardClaim_campaignId_recipientAddress_key" ON "RewardClaim"("campaignId", "recipientAddress");

-- CreateIndex
CREATE UNIQUE INDEX "Transaction_hash_key" ON "Transaction"("hash");

-- CreateIndex
CREATE INDEX "Transaction_hash_idx" ON "Transaction"("hash");

-- CreateIndex
CREATE INDEX "Transaction_fromAddress_idx" ON "Transaction"("fromAddress");

-- CreateIndex
CREATE INDEX "Transaction_toAddress_idx" ON "Transaction"("toAddress");

-- CreateIndex
CREATE INDEX "ContractEvent_contractAddress_eventName_idx" ON "ContractEvent"("contractAddress", "eventName");

-- CreateIndex
CREATE INDEX "ContractEvent_txHash_idx" ON "ContractEvent"("txHash");

-- CreateIndex
CREATE INDEX "ContractEvent_blockNumber_idx" ON "ContractEvent"("blockNumber");

-- CreateIndex
CREATE UNIQUE INDEX "ContractEvent_chainId_txHash_logIndex_key" ON "ContractEvent"("chainId", "txHash", "logIndex");

-- CreateIndex
CREATE UNIQUE INDEX "SyncCheckpoint_contractAddress_chainId_key" ON "SyncCheckpoint"("contractAddress", "chainId");

-- CreateIndex
CREATE INDEX "Notification_userAddress_read_idx" ON "Notification"("userAddress", "read");

-- CreateIndex
CREATE INDEX "AdminActivity_adminAddress_idx" ON "AdminActivity"("adminAddress");

-- CreateIndex
CREATE UNIQUE INDEX "GoldBar_serialNumber_key" ON "GoldBar"("serialNumber");

-- CreateIndex
CREATE UNIQUE INDEX "GoldBar_depositId_key" ON "GoldBar"("depositId");

-- CreateIndex
CREATE UNIQUE INDEX "GoldDeposit_goldBarId_key" ON "GoldDeposit"("goldBarId");
