"use client";

import React, { useState } from "react";
import { Search, CheckCircle2, AlertTriangle, Clock, ExternalLink, RefreshCw } from "lucide-react";
import { TARGET_NETWORK } from "../config/network";

export default function TransactionTracker() {
  const [hash, setHash] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const checkTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hash) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/transactions?hash=${hash.trim()}`);
      const data = await res.json();
      setResult(data);
    } catch (err: any) {
      setResult({ error: err.message || "Failed to query transaction status" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 rounded-2xl bg-dsm-card border border-dsm-border gold-border-glow space-y-4">
      <div className="flex items-center space-x-2.5 text-dsm-gold">
        <Clock className="w-5 h-5" />
        <h3 className="text-lg font-bold text-white">Live On-Chain Transaction Verifier</h3>
      </div>
      <p className="text-xs text-gray-400">
        Enter any BSC transaction hash to verify real-time block finality and execution confirmation.
      </p>

      <form onSubmit={checkTransaction} className="flex gap-2">
        <input
          type="text"
          placeholder="0x... (Transaction Hash)"
          value={hash}
          onChange={(e) => setHash(e.target.value)}
          required
          className="flex-1 px-4 py-2.5 rounded-xl bg-[#0c0c0c] border border-[#262626] text-white font-mono text-xs focus:outline-none focus:border-dsm-gold transition-colors"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-5 py-2.5 rounded-xl bg-dsm-gold text-black font-semibold text-xs flex items-center space-x-1.5 hover:bg-dsm-goldLight transition-colors disabled:opacity-50"
        >
          {loading ? (
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Search className="w-3.5 h-3.5" />
          )}
          <span>{loading ? "Checking..." : "Verify Status"}</span>
        </button>
      </form>

      {result && (
        <div className="mt-4 p-4 rounded-xl bg-[#090909] border border-[#1f1f1f] text-xs space-y-2">
          {result.error ? (
            <div className="text-amber-400 flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <span>{result.error}</span>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Status:</span>
                <span
                  className={`font-semibold flex items-center space-x-1 ${
                    result.status === "Success"
                      ? "text-emerald-400"
                      : result.status === "Pending"
                      ? "text-amber-400"
                      : "text-red-400"
                  }`}
                >
                  {result.status === "Success" && <CheckCircle2 className="w-3.5 h-3.5" />}
                  <span>{result.status}</span>
                </span>
              </div>

              {result.blockNumber && (
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">Block Number:</span>
                  <span className="font-mono text-white">#{result.blockNumber}</span>
                </div>
              )}

              {result.confirmations !== undefined && (
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">Confirmations:</span>
                  <span className="font-mono text-dsm-gold">{result.confirmations} Blocks</span>
                </div>
              )}

              <div className="pt-2 border-t border-[#1a1a1a] flex justify-end">
                <a
                  href={`${TARGET_NETWORK.explorerUrl}/tx/${hash}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-dsm-gold hover:underline flex items-center space-x-1 text-[11px]"
                >
                  <span>Inspect on BscScan Explorer</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
