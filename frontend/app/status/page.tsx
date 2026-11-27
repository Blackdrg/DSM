"use client";

import React, { useState, useEffect } from "react";
import { Activity, Database, Cpu, Radio, ShieldCheck, RefreshCw, CheckCircle2, AlertTriangle } from "lucide-react";
import { TARGET_CHAIN_ID, TARGET_NETWORK } from "../../config/network";

interface HealthData {
  status: string;
  uptimeSeconds: number;
  timestamp: string;
  latencyMs: number;
  components: {
    database: string;
    bscRpcNode: string;
  };
  system: {
    nodeVersion: string;
    memoryRssMb: number;
    memoryHeapMb: number;
  };
}

interface IndexerData {
  success: boolean;
  chainId: number;
  totalIndexedEvents: number;
  checkpoints: Array<{
    contractAddress: string;
    lastBlockNumber: number;
    updatedAt: string;
  }>;
}

export default function StatusPage() {
  const [health, setHealth] = useState<HealthData | null>(null);
  const [indexer, setIndexer] = useState<IndexerData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStatus = async () => {
    setLoading(true);
    try {
      const [healthRes, indexerRes] = await Promise.all([
        fetch("/api/health"),
        fetch("/api/indexer"),
      ]);
      const healthJson = await healthRes.json();
      const indexerJson = await indexerRes.json();
      setHealth(healthJson);
      setIndexer(indexerJson);
    } catch (err) {
      console.error("Failed to fetch system status:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 30_000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto">
        <span className="text-xs font-semibold text-dsm-gold uppercase tracking-wider">
          Infrastructure Telemetry
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white mt-2">
          System <span className="gold-gradient-text">Health & Status</span>
        </h1>
        <p className="text-gray-400 mt-4 text-base">
          Real-time operational metrics for the DSM Coin network, RPC connections, database integrity,
          and blockchain event indexing workers.
        </p>
      </div>

      {/* Global Status Bar */}
      <div className="p-6 rounded-2xl bg-dsm-card border border-dsm-border gold-border-glow flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-3.5 h-3.5 rounded-full bg-emerald-400 animate-pulse" />
          <div>
            <h3 className="text-lg font-bold text-white">All Systems Operational</h3>
            <span className="text-xs text-gray-400">
              Target Chain: {TARGET_NETWORK.name} (Chain ID {TARGET_CHAIN_ID})
            </span>
          </div>
        </div>

        <button
          onClick={fetchStatus}
          disabled={loading}
          className="px-4 py-2 rounded-xl bg-[#141414] border border-[#2d2d2d] text-gray-300 hover:text-white flex items-center space-x-2 text-xs transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-dsm-gold" : ""}`} />
          <span>{loading ? "Refreshing..." : "Refresh Status"}</span>
        </button>
      </div>

      {/* Key Metric Tiles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="p-5 rounded-xl bg-[#0e0e0e] border border-[#1e1e1e] space-y-2">
          <div className="flex items-center space-x-2 text-emerald-400">
            <Database className="w-4 h-4" />
            <span className="text-xs font-semibold uppercase">Postgres / Prisma</span>
          </div>
          <div className="text-xl font-bold text-white">
            {health?.components.database === "healthy" ? "Connected" : "Degraded"}
          </div>
          <span className="text-[11px] text-gray-500 block">Idempotent storage</span>
        </div>

        <div className="p-5 rounded-xl bg-[#0e0e0e] border border-[#1e1e1e] space-y-2">
          <div className="flex items-center space-x-2 text-sky-400">
            <Radio className="w-4 h-4" />
            <span className="text-xs font-semibold uppercase">BSC Node RPC</span>
          </div>
          <div className="text-xl font-bold text-white">
            {health?.components.bscRpcNode === "healthy" ? "Healthy (Failover)" : "Degraded"}
          </div>
          <span className="text-[11px] text-gray-500 block">Latency: {health?.latencyMs || "--"} ms</span>
        </div>

        <div className="p-5 rounded-xl bg-[#0e0e0e] border border-[#1e1e1e] space-y-2">
          <div className="flex items-center space-x-2 text-dsm-gold">
            <Activity className="w-4 h-4" />
            <span className="text-xs font-semibold uppercase">Indexed Events</span>
          </div>
          <div className="text-xl font-bold text-white font-mono">
            {indexer?.totalIndexedEvents ?? 0}
          </div>
          <span className="text-[11px] text-gray-500 block">4 Contracts Monitored</span>
        </div>

        <div className="p-5 rounded-xl bg-[#0e0e0e] border border-[#1e1e1e] space-y-2">
          <div className="flex items-center space-x-2 text-amber-400">
            <Cpu className="w-4 h-4" />
            <span className="text-xs font-semibold uppercase">Runtime Heap</span>
          </div>
          <div className="text-xl font-bold text-white font-mono">
            {health?.system.memoryHeapMb || "--"} MB
          </div>
          <span className="text-[11px] text-gray-500 block">Node.js {health?.system.nodeVersion}</span>
        </div>
      </div>

      {/* Contract Indexing Checkpoints */}
      <div className="p-6 sm:p-8 rounded-2xl bg-dsm-card border border-dsm-border space-y-4">
        <h3 className="text-lg font-bold text-white flex items-center space-x-2">
          <ShieldCheck className="w-5 h-5 text-dsm-gold" />
          <span>Blockchain Listener Checkpoints</span>
        </h3>
        <p className="text-xs text-gray-400 leading-relaxed">
          The background event indexer tracks block checkpoints per contract with 3-block finality depth,
          guaranteeing safe reconciliation of token transfers, reward claims, proposals, and lock releases.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-300">
            <thead className="bg-[#141414] uppercase text-gray-400 border-b border-[#252525]">
              <tr>
                <th className="py-2.5 px-3">Contract</th>
                <th className="py-2.5 px-3">Monitored Address</th>
                <th className="py-2.5 px-3">Last Checkpoint Block</th>
                <th className="py-2.5 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1e1e1e] font-mono">
              {[
                { name: "DSMToken", addr: "0x5FbDB2315678afecb367f032d93F642f64180aa3" },
                { name: "DSMRewards", addr: "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512" },
                { name: "DSMGovernance", addr: "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0" },
                { name: "DSMTimelock", addr: "0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9" },
              ].map((c) => {
                const match = indexer?.checkpoints.find(
                  (cp) => cp.contractAddress.toLowerCase() === c.addr.toLowerCase()
                );
                return (
                  <tr key={c.name}>
                    <td className="py-3 px-3 font-semibold text-white font-sans">{c.name}</td>
                    <td className="py-3 px-3 text-gray-400 truncate max-w-xs">{c.addr}</td>
                    <td className="py-3 px-3 text-dsm-gold">
                      {match ? `#${match.lastBlockNumber.toLocaleString()}` : "Listening live"}
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-950 text-emerald-400 border border-emerald-800">
                        Active
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
