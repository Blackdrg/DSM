"use client";

import React from "react";
import { ExternalLink } from "lucide-react";
import { TARGET_NETWORK } from "../../config/network";

export interface GoldTxRow {
  id: string;
  type: string;
  amountGrams: number;
  tokenAmount: string;
  txHash?: string | null;
  status: string;
  createdAt: string;
}

export default function GoldTransactionTable({
  transactions,
}: {
  transactions: GoldTxRow[];
}) {
  if (transactions.length === 0) {
    return (
      <div className="bg-dsm-card border border-dsm-border rounded-2xl p-8 text-center">
        <p className="text-sm text-dsm-textMuted">No DSM Gold transactions recorded yet.</p>
      </div>
    );
  }

  return (
    <div className="bg-dsm-card border border-dsm-border rounded-2xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-dsm-border text-[11px] uppercase tracking-wider text-dsm-textMuted bg-dsm-dark/60">
              <th className="py-3.5 px-4">Type</th>
              <th className="py-3.5 px-4">Gold (g)</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4">Date</th>
              <th className="py-3.5 px-4 text-right">Explorer</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-dsm-border text-sm">
            {transactions.map((tx) => (
              <tr key={tx.id} className="hover:bg-dsm-cardHover/60 transition-colors">
                <td className="py-3.5 px-4 font-semibold text-white">{tx.type}</td>
                <td className="py-3.5 px-4 text-dsm-gold font-medium">
                  {tx.amountGrams.toFixed(2)} g
                </td>
                <td className="py-3.5 px-4">
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                      tx.status === "Confirmed" || tx.status === "Completed"
                        ? "bg-emerald-500/10 text-emerald-400"
                        : "bg-amber-500/10 text-amber-300"
                    }`}
                  >
                    {tx.status}
                  </span>
                </td>
                <td className="py-3.5 px-4 text-dsm-textMuted">
                  {new Date(tx.createdAt).toLocaleString()}
                </td>
                <td className="py-3.5 px-4 text-right">
                  {tx.txHash ? (
                    <a
                      href={`${TARGET_NETWORK.explorerUrl}/tx/${tx.txHash}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-dsm-gold hover:underline"
                    >
                      View <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <span className="text-xs text-dsm-textMuted">Off-chain / Pending</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
