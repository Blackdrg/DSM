"use client";

import React from "react";
import { TrendingUp } from "lucide-react";

interface GoldPriceCardProps {
  usdPerGram: number;
  illustrative?: boolean;
}

export default function GoldPriceCard({
  usdPerGram,
  illustrative = true,
}: GoldPriceCardProps) {
  const perOunce = usdPerGram * 31.1035;

  return (
    <div className="bg-dsm-card border border-dsm-border rounded-2xl p-6 gold-border-glow transition-all">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-dsm-gold" />
          <h3 className="text-base font-bold text-white">Reference Gold Price</h3>
        </div>
        {illustrative && (
          <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-dsm-goldMuted text-dsm-gold font-semibold">
            Illustrative
          </span>
        )}
      </div>

      <p className="text-3xl font-extrabold text-white">
        ${usdPerGram.toFixed(2)}{" "}
        <span className="text-sm font-normal text-dsm-textMuted">/ gram</span>
      </p>
      <p className="mt-1 text-xs text-dsm-textMuted">
        Approx. ${perOunce.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} / troy oz (999.9 Fine Gold)
      </p>
    </div>
  );
}
