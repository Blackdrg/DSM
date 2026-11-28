# DSM Coin Production Database & PostgreSQL Migration Guide

## 1. Overview
The DSM Coin ecosystem uses Prisma ORM with SQLite for local development (`file:./dev.db`) and PostgreSQL for staging and production deployments.

## 2. Production PostgreSQL Setup

### Step 1: Environment Configuration
In the production `.env` file (stored securely in cloud secret manager, never committed to Git):
```env
DATABASE_URL="postgresql://dsm_user:<STRONG_RANDOM_PASSWORD>@db-cluster.internal:5432/dsm_production?schema=public&sslmode=require"
```

### Step 2: Running Schema Migrations
For production database synchronization:
```bash
cd frontend
npx prisma migrate deploy
npx prisma generate
```

### Step 3: Automated Backups & Restoration Testing
1. **Daily Snapshot Policy:** Configure automated PostgreSQL snapshots every 24 hours with a 30-day retention window.
2. **Point-In-Time Recovery (PITR):** Enable WAL archiving for point-in-time recovery up to 7 days.
3. **Periodic Restoration Drills:** Test backup restoration in a staging environment monthly to verify data integrity.

## 3. Data Privacy & Minimization
- No personally identifiable information (PII) such as email, real names, phone numbers, or passwords is collected.
- Public wallet addresses are normalized and stored as public blockchain identifiers.
- Expired `WalletSession` nonces are marked revoked or deleted after session termination.
