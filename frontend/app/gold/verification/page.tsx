"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Lock } from "lucide-react";
import GoldSidebar from "../../../components/gold/GoldSidebar";
import GoldVerificationCard from "../../../components/gold/GoldVerificationCard";

interface KycResponse {
  status: string;
  provider: string;
  providerConfigured: boolean;
  verificationId: string | null;
  requirements: string[];
  history: Array<{
    id: number;
    eventType: string;
    description: string;
    createdAt: string;
  }>;
}

export default function GoldVerificationPage() {
  const [data, setData] = useState<KycResponse | null>(null);
  const [unauthorized, setUnauthorized] = useState(false);

  const loadStatus = useCallback(() => {
    fetch("/api/gold/kyc/status")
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

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col lg:flex-row gap-8">
        <GoldSidebar />

        <div className="flex-1 space-y-6">
          <div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">
              KYC <span className="gold-gradient-text">Verification</span>
            </h1>
            <p className="text-sm text-dsm-textMuted mt-1">
              Compliance screening required for DSMG issuance and physical gold redemption.
            </p>
          </div>

          {unauthorized && (
            <div className="flex items-center gap-3 bg-dsm-card border border-dsm-gold/30 rounded-2xl p-5 text-sm text-amber-200">
              <Lock className="w-5 h-5 text-dsm-gold shrink-0" />
              <span>Connect and sign in with your wallet to view or initiate KYC verification.</span>
            </div>
          )}

          <GoldVerificationCard
            status={data?.status ?? "Unverified"}
            provider={data?.provider ?? "unconfigured"}
            providerConfigured={data?.providerConfigured ?? false}
            verificationId={data?.verificationId ?? null}
            requirements={
              data?.requirements ?? [
                "Government-issued Photo ID",
                "Proof of Residential Address",
                "Sanctions & AML Screening",
              ]
            }
            onSessionStarted={loadStatus}
          />

          <div className="bg-dsm-card border border-dsm-border rounded-2xl p-6">
            <h2 className="text-lg font-bold text-white mb-4">Verification History</h2>
            {!data?.history?.length ? (
              <p className="text-sm text-dsm-textMuted">No compliance events recorded yet.</p>
            ) : (
              <ul className="space-y-3">
                {data.history.map((ev) => (
                  <li
                    key={ev.id}
                    className="flex flex-wrap items-center justify-between gap-2 bg-dsm-dark/70 border border-dsm-border rounded-xl px-4 py-3 text-sm"
                  >
                    <div>
                      <span className="font-semibold text-dsm-gold">{ev.eventType}</span>
                      <p className="text-xs text-gray-300 mt-0.5">{ev.description}</p>
                    </div>
                    <span className="text-xs text-dsm-textMuted">
                      {new Date(ev.createdAt).toLocaleString()}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
