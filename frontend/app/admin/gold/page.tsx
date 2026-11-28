"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Shield, Lock, PlusCircle } from "lucide-react";
import GoldSidebar from "../../../components/gold/GoldSidebar";
import GoldReserveCard from "../../../components/gold/GoldReserveCard";

interface AdminGoldData {
  summary: {
    totalVerifiedGrams: number;
    outstandingTokenGrams: number;
    backingRatioPct: number;
    reconciliationStatus: string;
    lastAuditAt: string | null;
  };
  adminLogs: Array<{
    id: string;
    adminAddress: string;
    action: string;
    detailsJson: string | null;
    createdAt: string;
  }>;
}

export default function AdminGoldPage() {
  const [data, setData] = useState<AdminGoldData | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [custodian, setCustodian] = useState("Brink's Global Vault");
  const [quantityGrams, setQuantityGrams] = useState("1000");
  const [auditor, setAuditor] = useState("Independent Bullion Audit LLP");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadAdmin = useCallback(() => {
    fetch("/api/admin/gold/reserves")
      .then(async (res) => {
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          setAuthError(err.error || "Admin privileges required.");
          return null;
        }
        setAuthError(null);
        return res.json();
      })
      .then((json) => {
        if (json?.success) setData(json);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadAdmin();
  }, [loadAdmin]);

  async function handleAttest(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/gold/reserves/attest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          custodian,
          quantityGrams: Number(quantityGrams),
          auditor,
          purityPct: 99.99,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback(json.error || "Failed to submit attestation.");
      } else {
        setFeedback(`Reserve #${json.reserveId} attested and logged.`);
        loadAdmin();
      }
    } catch {
      setFeedback("Network error submitting attestation.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col lg:flex-row gap-8">
        <GoldSidebar />

        <div className="flex-1 space-y-6">
          <div className="flex items-center gap-3">
            <Shield className="w-7 h-7 text-dsm-gold" />
            <div>
              <h1 className="text-3xl font-extrabold text-white tracking-tight">
                Gold <span className="gold-gradient-text">Administration</span>
              </h1>
              <p className="text-sm text-dsm-textMuted">
                Reserve management, audit attestations, issuance controls, and compliance logs.
              </p>
            </div>
          </div>

          {authError && (
            <div className="flex items-center gap-3 bg-dsm-card border border-amber-500/30 rounded-2xl p-5 text-sm text-amber-200">
              <Lock className="w-5 h-5 text-dsm-gold shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <GoldReserveCard
            totalVerifiedGrams={data?.summary.totalVerifiedGrams ?? 0}
            outstandingTokenGrams={data?.summary.outstandingTokenGrams ?? 0}
            backingRatioPct={data?.summary.backingRatioPct ?? 0}
            reconciliationStatus={data?.summary.reconciliationStatus ?? "Unreconciled"}
            lastAuditAt={data?.summary.lastAuditAt ?? null}
          />

          <form
            onSubmit={handleAttest}
            className="bg-dsm-card border border-dsm-border rounded-2xl p-6 space-y-4"
          >
            <div className="flex items-center gap-2">
              <PlusCircle className="w-5 h-5 text-dsm-gold" />
              <h2 className="text-lg font-bold text-white">Submit Reserve Attestation</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-dsm-textMuted mb-1.5">Custodian</label>
                <input
                  value={custodian}
                  onChange={(e) => setCustodian(e.target.value)}
                  className="w-full bg-dsm-dark border border-dsm-border rounded-xl px-3.5 py-2.5 text-sm text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-xs text-dsm-textMuted mb-1.5">Verified Grams</label>
                <input
                  type="number"
                  min="1"
                  value={quantityGrams}
                  onChange={(e) => setQuantityGrams(e.target.value)}
                  className="w-full bg-dsm-dark border border-dsm-border rounded-xl px-3.5 py-2.5 text-sm text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-xs text-dsm-textMuted mb-1.5">Auditor</label>
                <input
                  value={auditor}
                  onChange={(e) => setAuditor(e.target.value)}
                  className="w-full bg-dsm-dark border border-dsm-border rounded-xl px-3.5 py-2.5 text-sm text-white"
                  required
                />
              </div>
            </div>

            {feedback && (
              <p className="text-xs text-dsm-gold bg-dsm-goldMuted px-3.5 py-2 rounded-xl">
                {feedback}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || Boolean(authError)}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-dsm-goldDark via-dsm-gold to-dsm-goldLight text-black font-bold text-sm hover:opacity-90 disabled:opacity-50 transition"
            >
              {submitting ? "Recording Attestation..." : "Record Reserve Attestation"}
            </button>
          </form>

          <div className="bg-dsm-card border border-dsm-border rounded-2xl p-6">
            <h2 className="text-lg font-bold text-white mb-4">Admin Audit Trail</h2>
            {!data?.adminLogs?.length ? (
              <p className="text-sm text-dsm-textMuted">No admin actions logged yet.</p>
            ) : (
              <div className="space-y-2.5">
                {data.adminLogs.map((log) => (
                  <div
                    key={log.id}
                    className="flex flex-wrap items-center justify-between gap-2 bg-dsm-dark/70 border border-dsm-border rounded-xl px-4 py-2.5 text-xs"
                  >
                    <div>
                      <span className="font-bold text-dsm-gold">{log.action}</span>
                      <span className="text-dsm-textMuted ml-2 font-mono">{log.adminAddress}</span>
                    </div>
                    <span className="text-dsm-textMuted">
                      {new Date(log.createdAt).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
