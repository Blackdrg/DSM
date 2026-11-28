"use client";

import React, { useEffect, useState } from "react";
import { Lock } from "lucide-react";
import GoldSidebar from "../../../components/gold/GoldSidebar";
import GoldTransactionTable, { GoldTxRow } from "../../../components/gold/GoldTransactionTable";

export default function GoldTransactionsPage() {
  const [rows, setRows] = useState<GoldTxRow[]>([]);
  const [unauthorized, setUnauthorized] = useState(false);

  useEffect(() => {
    fetch("/api/gold/transactions")
      .then(async (res) => {
        if (res.status === 401) {
          setUnauthorized(true);
          return null;
        }
        return res.json();
      })
      .then((json) => {
        if (!json?.success) return;
        const combined: GoldTxRow[] = [
          ...(json.issuances || []).map((i: { id: number; amountGrams: number; tokenAmount: string; issuerTxHash?: string; createdAt: string }) => ({
            id: `iss-${i.id}`,
            type: "Issuance",
            amountGrams: i.amountGrams,
            tokenAmount: i.tokenAmount,
            txHash: i.issuerTxHash,
            status: "Confirmed",
            createdAt: i.createdAt,
          })),
          ...(json.redemptions || []).map((r: { id: number; requestedGrams: number; tokenAmount: string; processedTxHash?: string; status: string; createdAt: string }) => ({
            id: `red-${r.id}`,
            type: "Redemption",
            amountGrams: r.requestedGrams,
            tokenAmount: r.tokenAmount,
            txHash: r.processedTxHash,
            status: r.status,
            createdAt: r.createdAt,
          })),
        ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setRows(combined);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col lg:flex-row gap-8">
        <GoldSidebar />

        <div className="flex-1 space-y-6">
          <div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">
              Gold <span className="gold-gradient-text">Transactions</span>
            </h1>
            <p className="text-sm text-dsm-textMuted mt-1">
              Complete history of DSMG issuances, transfers, and physical redemption records.
            </p>
          </div>

          {unauthorized && (
            <div className="flex items-center gap-3 bg-dsm-card border border-dsm-gold/30 rounded-2xl p-5 text-sm text-amber-200">
              <Lock className="w-5 h-5 text-dsm-gold shrink-0" />
              <span>Connect and sign in with your wallet to view your transaction history.</span>
            </div>
          )}

          <GoldTransactionTable transactions={rows} />
        </div>
      </div>
    </div>
  );
}
