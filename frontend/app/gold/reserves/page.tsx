"use client";

import React, { useEffect, useState } from "react";
import { FileText, ShieldCheck, Lock } from "lucide-react";
import GoldSidebar from "../../../components/gold/GoldSidebar";
import GoldReserveCard from "../../../components/gold/GoldReserveCard";

interface ReservesResponse {
  summary: {
    totalVerifiedGrams: number;
    outstandingTokenGrams: number;
    backingRatioPct: number;
    reconciliationStatus: string;
    lastAuditAt: string | null;
  };
  reserves: Array<{
    id: number;
    quantityGrams: number;
    purityPct: number;
    custodian: string;
    status: string;
    createdAt: string;
    attestations: Array<{
      id: number;
      auditor: string;
      reportUrl: string | null;
      verifiedAt: string;
    }>;
  }>;
  bars: Array<{
    id: number;
    serialNumber: string;
    weightGrams: number;
    assayPct: number;
    custodian: string;
    acquiredAt: string;
  }>;
}

export default function GoldReservesPage() {
  const [data, setData] = useState<ReservesResponse | null>(null);
  const [unauthorized, setUnauthorized] = useState(false);

  useEffect(() => {
    fetch("/api/gold/reserves")
      .then(async (res) => {
        if (res.status === 401) {
          setUnauthorized(true);
          return null;
        }
        return res.json();
      })
      .then((json) => {
        if (json?.success) setData(json);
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
              Reserve <span className="gold-gradient-text">Transparency</span>
            </h1>
            <p className="text-sm text-dsm-textMuted mt-1">
              Audited bullion vault records, bar serial numbers, and token liability reconciliation.
            </p>
          </div>

          {unauthorized && (
            <div className="flex items-center gap-3 bg-dsm-card border border-dsm-gold/30 rounded-2xl p-5 text-sm text-amber-200">
              <Lock className="w-5 h-5 text-dsm-gold shrink-0" />
              <span>Connect and sign in with your wallet to inspect authenticated reserve audit records.</span>
            </div>
          )}

          <GoldReserveCard
            totalVerifiedGrams={data?.summary.totalVerifiedGrams ?? 0}
            outstandingTokenGrams={data?.summary.outstandingTokenGrams ?? 0}
            backingRatioPct={data?.summary.backingRatioPct ?? 0}
            reconciliationStatus={data?.summary.reconciliationStatus ?? "Unreconciled"}
            lastAuditAt={data?.summary.lastAuditAt ?? null}
          />

          <div className="bg-dsm-card border border-dsm-border rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <ShieldCheck className="w-5 h-5 text-dsm-gold" />
              <h2 className="text-lg font-bold text-white">Custodian Vault Reserves &amp; Attestations</h2>
            </div>

            {!data?.reserves?.length ? (
              <p className="text-sm text-dsm-textMuted">No reserve records found.</p>
            ) : (
              <div className="space-y-4">
                {data.reserves.map((r) => (
                  <div
                    key={r.id}
                    className="bg-dsm-dark/70 border border-dsm-border rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-sm font-bold text-white">
                        Reserve #{r.id} — {r.custodian}
                      </p>
                      <p className="text-xs text-dsm-textMuted mt-1">
                        Quantity: <strong className="text-dsm-gold">{r.quantityGrams} g</strong> • Purity:{" "}
                        <strong>{r.purityPct}%</strong> • Status: <strong>{r.status}</strong>
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {r.attestations.map((a) => (
                        <span
                          key={a.id}
                          className="inline-flex items-center gap-1.5 text-xs bg-dsm-goldMuted text-dsm-gold px-3 py-1.5 rounded-lg"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          {a.auditor} ({new Date(a.verifiedAt).toLocaleDateString()})
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-dsm-card border border-dsm-border rounded-2xl p-6">
            <h2 className="text-lg font-bold text-white mb-4">Allocated Gold Bars</h2>
            {!data?.bars?.length ? (
              <p className="text-sm text-dsm-textMuted">No individual gold bar serial records yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-dsm-border text-xs uppercase text-dsm-textMuted">
                      <th className="py-2.5 px-3">Serial #</th>
                      <th className="py-2.5 px-3">Weight (g)</th>
                      <th className="py-2.5 px-3">Assay</th>
                      <th className="py-2.5 px-3">Custodian</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-dsm-border">
                    {data.bars.map((bar) => (
                      <tr key={bar.id}>
                        <td className="py-2.5 px-3 font-mono text-dsm-gold">{bar.serialNumber}</td>
                        <td className="py-2.5 px-3 text-white">{bar.weightGrams} g</td>
                        <td className="py-2.5 px-3 text-emerald-400">{bar.assayPct}%</td>
                        <td className="py-2.5 px-3 text-dsm-textMuted">{bar.custodian}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
