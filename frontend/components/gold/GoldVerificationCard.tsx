"use client";

import React, { useState } from "react";
import { UserCheck, ShieldAlert, CheckCircle2, Clock } from "lucide-react";

interface GoldVerificationCardProps {
  status: string;
  provider: string;
  providerConfigured: boolean;
  verificationId: string | null;
  requirements: string[];
  onSessionStarted?: () => void;
}

export default function GoldVerificationCard({
  status,
  provider,
  providerConfigured,
  verificationId,
  requirements,
  onSessionStarted,
}: GoldVerificationCardProps) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function startSession() {
    setLoading(true);
    setMessage(null);
    setError(null);
    try {
      const res = await fetch("/api/gold/kyc/session", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to start KYC session.");
      } else {
        setMessage(data.message || "KYC session initiated.");
        onSessionStarted?.();
      }
    } catch {
      setError("Network error starting KYC session.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-dsm-card border border-dsm-border rounded-2xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <UserCheck className="w-5 h-5 text-dsm-gold" />
          <h3 className="text-lg font-bold text-white">Identity &amp; AML Verification</h3>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full ${
            status === "Verified"
              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
              : "bg-amber-500/10 text-amber-300 border border-amber-500/30"
          }`}
        >
          {status === "Verified" ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
          {status}
        </span>
      </div>

      {!providerConfigured && (
        <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
          <span>
            KYC adapter is operating in fail-closed mode (provider: <strong>{provider}</strong>). Issuance and redemption remain blocked until a live KYC provider is configured.
          </span>
        </div>
      )}

      {verificationId && (
        <div className="text-xs text-dsm-textMuted bg-dsm-dark/70 border border-dsm-border rounded-xl px-4 py-2.5">
          Latest Session ID: <span className="text-white font-mono">{verificationId}</span>
        </div>
      )}

      <div>
        <h4 className="text-xs font-semibold uppercase tracking-wider text-dsm-textMuted mb-2.5">
          Verification Requirements
        </h4>
        <ul className="space-y-2">
          {requirements.map((req, idx) => (
            <li key={idx} className="flex items-center gap-2.5 text-sm text-gray-300">
              <span className="w-5 h-5 rounded-full bg-dsm-goldMuted text-dsm-gold text-xs font-bold flex items-center justify-center">
                {idx + 1}
              </span>
              {req}
            </li>
          ))}
        </ul>
      </div>

      {message && (
        <p className="text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-3">
          {message}
        </p>
      )}
      {error && (
        <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/30 rounded-xl p-3">
          {error}
        </p>
      )}

      <button
        onClick={startSession}
        disabled={loading}
        className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-dsm-goldDark via-dsm-gold to-dsm-goldLight text-black font-bold text-sm hover:opacity-90 disabled:opacity-50 transition"
      >
        {loading ? "Starting Session..." : "Start Verification Session"}
      </button>
    </div>
  );
}
