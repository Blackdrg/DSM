"use client";

import React from "react";
import Link from "next/link";
import { Coins, ArrowUpRight, RefreshCw, ShieldAlert } from "lucide-react";

interface GoldBalanceCardProps {
  dsmgBalance: number;
  goldGrams: number;
  estimatedUsdValue: number;
  kycStatus: string;
  authenticated: boolean;
}

export default function GoldBalanceCard({
  dsmgBalance,
  goldGrams,
  estimatedUsdValue,
  kycStatus,
  authenticated,
}: GoldBalanceCardProps) {
  return (
    <div className="bg-gradient-to-br from-[#16130b] via-dsm-card to-dsm-card border border-dsm-gold/30 rounded-2xl p-6 shadow-goldGlow">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-dsm-gold bg-dsm-goldMuted px-2.5 py-1 rounded-full">
            <Coins className="w-3.5 h-3.5" /> Your DSMG Balance
          </span>
          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-4xl sm:text-5xl font-extrabold gold-gradient-text tracking-tight">
              {dsmgBalance.toFixed(2)}
            </span>
            <span className="text-lg font-bold text-dsm-gold">DSMG</span>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-dsm-textMuted">
            <span>
              Gold equivalent:{" "}
              <strong className="text-white">{goldGrams.toFixed(2)} g</strong>
            </span>
            <span>•</span>
            <span>
              Est. Value:{" "}
              <strong className="text-white">
                ${estimatedUsdValue.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </strong>
            </span>
          </div>
        </div>

        <div className="flex flex-col items-end gap-2">
          <span
            className={`text-xs font-semibold px-3 py-1 rounded-full border ${
              kycStatus === "Verified"
                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                : "bg-amber-500/10 text-amber-300 border-amber-500/30"
            }`}
          >
            KYC: {authenticated ? kycStatus : "Sign in required"}
          </span>
          <span className="text-[11px] text-dsm-textMuted">1 DSMG = 1.00 g Fine Gold (999.9)</span>
        </div>
      </div>

      <div className="mt-6 pt-5 border-t border-dsm-border flex flex-wrap gap-3">
        <Link
          href="/gold/reserves"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-dsm-goldDark via-dsm-gold to-dsm-goldLight text-black font-bold text-sm hover:opacity-90 transition"
        >
          View Reserves <ArrowUpRight className="w-4 h-4" />
        </Link>
        <Link
          href="/gold/transactions"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-dsm-cardHover border border-dsm-border text-white font-medium text-sm hover:border-dsm-gold/50 transition"
        >
          <RefreshCw className="w-4 h-4 text-dsm-gold" /> Transactions
        </Link>
        <Link
          href="/gold/redeem"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-dsm-cardHover border border-dsm-border text-white font-medium text-sm hover:border-dsm-gold/50 transition"
        >
          Redeem Gold
        </Link>
      </div>

      {!authenticated && (
        <div className="mt-4 flex items-center gap-2 text-xs text-amber-300/90 bg-amber-500/10 border border-amber-500/20 rounded-xl px-3.5 py-2.5">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>
            Showing illustrative layout. Connect your wallet and sign in to load live account balances and KYC status.
          </span>
        </div>
      )}
    </div>
  );
}
