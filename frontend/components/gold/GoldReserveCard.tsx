"use client";

import React from "react";
import { ShieldCheck, CheckCircle2, AlertTriangle } from "lucide-react";

interface GoldReserveCardProps {
  totalVerifiedGrams: number;
  outstandingTokenGrams: number;
  backingRatioPct: number;
  reconciliationStatus: string;
  lastAuditAt: string | null;
}

export default function GoldReserveCard({
  totalVerifiedGrams,
  outstandingTokenGrams,
  backingRatioPct,
  reconciliationStatus,
  lastAuditAt,
}: GoldReserveCardProps) {
  const isHealthy = reconciliationStatus === "Balanced" || reconciliationStatus === "Surplus";

  return (
    <div className="bg-dsm-card border border-dsm-border rounded-2xl p-6 gold-border-glow transition-all">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-5 h-5 text-dsm-gold" />
          <h3 className="text-base font-bold text-white">Reserve Transparency</h3>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${
            isHealthy
              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
              : "bg-amber-500/10 text-amber-300 border border-amber-500/30"
          }`}
        >
          {isHealthy ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
          {reconciliationStatus}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-dsm-dark/70 border border-dsm-border rounded-xl p-3.5">
          <p className="text-[11px] uppercase tracking-wider text-dsm-textMuted">Verified Gold</p>
          <p className="mt-1 text-lg font-bold text-white">{totalVerifiedGrams.toLocaleString()} g</p>
        </div>
        <div className="bg-dsm-dark/70 border border-dsm-border rounded-xl p-3.5">
          <p className="text-[11px] uppercase tracking-wider text-dsm-textMuted">Outstanding DSMG</p>
          <p className="mt-1 text-lg font-bold text-dsm-gold">{outstandingTokenGrams.toLocaleString()} g</p>
        </div>
        <div className="bg-dsm-dark/70 border border-dsm-border rounded-xl p-3.5">
          <p className="text-[11px] uppercase tracking-wider text-dsm-textMuted">Backing Ratio</p>
          <p className="mt-1 text-lg font-bold text-emerald-400">{backingRatioPct}%</p>
        </div>
        <div className="bg-dsm-dark/70 border border-dsm-border rounded-xl p-3.5">
          <p className="text-[11px] uppercase tracking-wider text-dsm-textMuted">Last Audit</p>
          <p className="mt-1 text-sm font-semibold text-gray-200">
            {lastAuditAt ? new Date(lastAuditAt).toLocaleDateString() : "Pending"}
          </p>
        </div>
      </div>
    </div>
  );
}
