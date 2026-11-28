"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Lock } from "lucide-react";
import GoldSidebar from "../../../components/gold/GoldSidebar";
import GoldRedemptionForm from "../../../components/gold/GoldRedemptionForm";
import GoldTransactionTable, { GoldTxRow } from "../../../components/gold/GoldTransactionTable";

export default function GoldRedeemPage() {
  const [kycVerified, setKycVerified] = useState(false);
  const [redemptions, setRedemptions] = useState<GoldTxRow[]>([]);
  const [unauthorized, setUnauthorized] = useState(false);

  const loadData = useCallback(() => {
    Promise.all([fetch("/api/gold/kyc/status"), fetch("/api/gold/redemptions")])
      .then(async ([kycRes, redRes]) => {
        if (kycRes.status === 401 || redRes.status === 401) {
          setUnauthorized(true);
          return;
        }
        const kycJson = await kycRes.json();
        const redJson = await redRes.json();
        if (kycJson?.success) setKycVerified(Boolean(kycJson.verified));
        if (redJson?.success) {
          setRedemptions(
            (redJson.redemptions || []).map(
              (r: {
                id: number;
                requestedGrams: number;
                tokenAmount: string;
                processedTxHash?: string;
                status: string;
                createdAt: string;
              }) => ({
                id: `red-${r.id}`,
                type: "Redemption",
                amountGrams: r.requestedGrams,
                tokenAmount: r.tokenAmount,
                txHash: r.processedTxHash,
                status: r.status,
                createdAt: r.createdAt,
              })
            )
          );
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col lg:flex-row gap-8">
        <GoldSidebar />

        <div className="flex-1 space-y-6">
          <div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">
              Redeem <span className="gold-gradient-text">DSMG</span>
            </h1>
            <p className="text-sm text-dsm-textMuted mt-1">
              Burn DSMG tokens to request physical bullion delivery or vault settlement.
            </p>
          </div>

          {unauthorized && (
            <div className="flex items-center gap-3 bg-dsm-card border border-dsm-gold/30 rounded-2xl p-5 text-sm text-amber-200">
              <Lock className="w-5 h-5 text-dsm-gold shrink-0" />
              <span>Connect and sign in with your wallet to submit or track redemptions.</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <GoldRedemptionForm kycVerified={kycVerified} onSuccess={loadData} />

            <div className="bg-dsm-card border border-dsm-border rounded-2xl p-6 space-y-4">
              <h3 className="text-lg font-bold text-white">Settlement &amp; Custody Terms</h3>
              <ul className="space-y-3 text-sm text-dsm-textMuted">
                <li>• Minimum redemption: 1.00 g (1.00 DSMG).</li>
                <li>• Standard refining &amp; custody fee: 0.50% (50 bps).</li>
                <li>• KYC/AML verification is mandatory prior to token burn.</li>
                <li>• Testnet demonstration: simulated redemptions do not trigger physical delivery.</li>
              </ul>
            </div>
          </div>

          <div>
            <h2 className="text-lg font-bold text-white mb-3">Your Redemption Requests</h2>
            <GoldTransactionTable transactions={redemptions} />
          </div>
        </div>
      </div>
    </div>
  );
}
