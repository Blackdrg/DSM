"use client";

import React, { useEffect, useState } from "react";
import GoldSidebar from "../../components/gold/GoldSidebar";
import GoldBalanceCard from "../../components/gold/GoldBalanceCard";
import GoldReserveCard from "../../components/gold/GoldReserveCard";
import GoldPriceCard from "../../components/gold/GoldPriceCard";
import GoldTransactionTable, { GoldTxRow } from "../../components/gold/GoldTransactionTable";

interface DashboardPayload {
  account: {
    address: string;
    role: string;
    kycStatus: string;
    kycVerified: boolean;
  };
  balances: {
    dsmg: number;
    goldGrams: number;
    estimatedUsdValue: number;
  };
  referencePrice: {
    usdPerGram: number;
    illustrative: boolean;
  };
  reserveSummary: {
    totalVerifiedGrams: number;
    outstandingTokenGrams: number;
    backingRatioPct: number;
    reconciliationStatus: string;
    lastAuditAt: string | null;
  };
  recentTransactions: GoldTxRow[];
}

export default function GoldOverviewPage() {
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [authenticated, setAuthenticated] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/gold/dashboard")
      .then(async (res) => {
        if (res.status === 401) {
          setAuthenticated(false);
          return null;
        }
        return res.json();
      })
      .then((json) => {
        if (json?.success) setData(json);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col lg:flex-row gap-8">
        <GoldSidebar />

        <div className="flex-1 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-extrabold text-white tracking-tight">
                DSM <span className="gold-gradient-text">Gold</span> Overview
              </h1>
              <p className="text-sm text-dsm-textMuted mt-1">
                100% reserve-backed digital gold ecosystem on BNB Smart Chain Testnet.
              </p>
            </div>
            {loading && (
              <span className="text-xs text-dsm-gold animate-pulse">Syncing ledger...</span>
            )}
          </div>

          <GoldBalanceCard
            dsmgBalance={data?.balances.dsmg ?? 0}
            goldGrams={data?.balances.goldGrams ?? 0}
            estimatedUsdValue={data?.balances.estimatedUsdValue ?? 0}
            kycStatus={data?.account.kycStatus ?? "Unverified"}
            authenticated={authenticated}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2">
              <GoldReserveCard
                totalVerifiedGrams={data?.reserveSummary.totalVerifiedGrams ?? 0}
                outstandingTokenGrams={data?.reserveSummary.outstandingTokenGrams ?? 0}
                backingRatioPct={data?.reserveSummary.backingRatioPct ?? 0}
                reconciliationStatus={data?.reserveSummary.reconciliationStatus ?? "Unreconciled"}
                lastAuditAt={data?.reserveSummary.lastAuditAt ?? null}
              />
            </div>
            <GoldPriceCard
              usdPerGram={data?.referencePrice.usdPerGram ?? 85.4}
              illustrative={data?.referencePrice.illustrative ?? true}
            />
          </div>

          <div>
            <h2 className="text-lg font-bold text-white mb-3">Recent Gold Activity</h2>
            <GoldTransactionTable transactions={data?.recentTransactions ?? []} />
          </div>
        </div>
      </div>
    </div>
  );
}
