"use client";

import React, { useState } from "react";
import { PackageCheck, AlertCircle, CheckCircle2 } from "lucide-react";

interface GoldRedemptionFormProps {
  kycVerified: boolean;
  onSuccess?: () => void;
}

export default function GoldRedemptionForm({
  kycVerified,
  onSuccess,
}: GoldRedemptionFormProps) {
  const [grams, setGrams] = useState("10");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const parsed = Number(grams) || 0;
  const feeGrams = parsed * 0.005; // 0.50%
  const netGrams = Math.max(0, parsed - feeGrams);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/gold/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tokenAmount: String(parsed),
          requestedGrams: parsed,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to submit redemption request.");
      } else {
        setSuccessMsg("Redemption request submitted and queued for settlement.");
        onSuccess?.();
      }
    } catch {
      setError("Network error submitting redemption request.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-dsm-card border border-dsm-border rounded-2xl p-6 space-y-5"
    >
      <div className="flex items-center gap-2.5">
        <PackageCheck className="w-5 h-5 text-dsm-gold" />
        <h3 className="text-lg font-bold text-white">Request Physical Gold Redemption</h3>
      </div>

      {!kycVerified && (
        <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
          <span>
            KYC verification is required before redeeming DSMG. Requests fail closed until a verified KYC provider confirms your identity.
          </span>
        </div>
      )}

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-dsm-textMuted mb-2">
          Redemption Amount (DSMG / Grams)
        </label>
        <input
          type="number"
          min="1"
          step="0.01"
          value={grams}
          onChange={(e) => setGrams(e.target.value)}
          className="w-full bg-dsm-dark border border-dsm-border rounded-xl px-4 py-3 text-white focus:outline-none focus:border-dsm-gold"
          placeholder="Enter grams to redeem"
          required
        />
      </div>

      <div className="bg-dsm-dark/70 border border-dsm-border rounded-xl p-4 space-y-2 text-sm">
        <div className="flex justify-between text-dsm-textMuted">
          <span>Redemption Fee (0.50%)</span>
          <span className="text-white">{feeGrams.toFixed(4)} g</span>
        </div>
        <div className="flex justify-between font-semibold">
          <span className="text-dsm-textMuted">Net Deliverable Gold</span>
          <span className="text-dsm-gold">{netGrams.toFixed(4)} g</span>
        </div>
        <div className="flex justify-between text-xs text-dsm-textMuted pt-1 border-t border-dsm-border">
          <span>Settlement Method</span>
          <span>Insured Vault Pickup / Courier (T+3)</span>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 text-xs text-red-400 bg-red-500/10 border border-red-500/30 rounded-xl p-3">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-3">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting || parsed <= 0}
        className="w-full py-3 rounded-xl bg-gradient-to-r from-dsm-goldDark via-dsm-gold to-dsm-goldLight text-black font-bold text-sm hover:opacity-90 disabled:opacity-50 transition"
      >
        {submitting ? "Submitting Request..." : "Submit Redemption Request"}
      </button>
    </form>
  );
}
