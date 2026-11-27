"use client";

import React, { useState } from "react";
import { Landmark, Lock, ShieldCheck, Clock, Calendar, ExternalLink, AlertCircle, ArrowUpRight } from "lucide-react";
import { DSM_CONTRACT_ADDRESS, TARGET_NETWORK } from "../../config/network";

interface LockEntry {
  id: number;
  label: string;
  category: "Treasury Reserve" | "Liquidity Pool" | "Development Vesting";
  amount: string;
  percentageOfSupply: string;
  beneficiary: string;
  unlockDate: string;
  status: "Locked" | "Linear Vesting" | "Released";
}

const TIMELOCK_ENTRIES: LockEntry[] = [
  {
    id: 1,
    label: "Treasury Cold Reserve Tranche 1",
    category: "Treasury Reserve",
    amount: "50,000,000 DSM",
    percentageOfSupply: "5.0%",
    beneficiary: "0x89205A3A3b2A69De6Dbf7f01ED13B2108B2c43e7",
    unlockDate: "November 27, 2027 (12 Months)",
    status: "Locked",
  },
  {
    id: 2,
    label: "Treasury Cold Reserve Tranche 2",
    category: "Treasury Reserve",
    amount: "50,000,000 DSM",
    percentageOfSupply: "5.0%",
    beneficiary: "0x89205A3A3b2A69De6Dbf7f01ED13B2108B2c43e7",
    unlockDate: "November 27, 2028 (24 Months)",
    status: "Locked",
  },
  {
    id: 3,
    label: "Core Development Vesting Tranche",
    category: "Development Vesting",
    amount: "50,000,000 DSM",
    percentageOfSupply: "5.0%",
    beneficiary: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
    unlockDate: "May 27, 2027 (6 Months)",
    status: "Linear Vesting",
  },
  {
    id: 4,
    label: "Initial DEX Liquidity Pool LP Lock",
    category: "Liquidity Pool",
    amount: "200,000,000 DSM",
    percentageOfSupply: "20.0%",
    beneficiary: "PinkLock BSC Locker",
    unlockDate: "November 27, 2027 (365 Days)",
    status: "Locked",
  },
];

export default function TreasuryPage() {
  const [filter, setFilter] = useState<string>("All");

  const filtered = TIMELOCK_ENTRIES.filter((item) => {
    if (filter === "All") return true;
    return item.category === filter;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto">
        <span className="text-xs font-semibold text-dsm-gold uppercase tracking-wider">
          Custodial Transparency
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white mt-2">
          Treasury & <span className="gold-gradient-text">Timelock Vault</span>
        </h1>
        <p className="text-gray-400 mt-4 text-base">
          Verifiable on-chain custody. Every token allocation reserved for long-term treasury and
          development is mathematically locked under verifiable time schedules.
        </p>
      </div>

      {/* Top Telemetry Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-dsm-card border border-dsm-border gold-border-glow">
          <div className="flex items-center space-x-3 text-dsm-gold mb-2">
            <Landmark className="w-5 h-5" />
            <span className="text-xs font-bold uppercase tracking-wider">Total Treasury Allocation</span>
          </div>
          <div className="text-3xl font-extrabold text-white mt-2 font-mono">100,000,000 DSM</div>
          <span className="text-xs text-gray-400 block mt-1">10% of total fixed supply</span>
        </div>

        <div className="p-6 rounded-2xl bg-dsm-card border border-dsm-border gold-border-glow">
          <div className="flex items-center space-x-3 text-emerald-400 mb-2">
            <Lock className="w-5 h-5" />
            <span className="text-xs font-bold uppercase tracking-wider">Total Mathematically Locked</span>
          </div>
          <div className="text-3xl font-extrabold text-white mt-2 font-mono">350,000,000 DSM</div>
          <span className="text-xs text-emerald-400 block mt-1">✓ 35% of total supply locked</span>
        </div>

        <div className="p-6 rounded-2xl bg-dsm-card border border-dsm-border gold-border-glow">
          <div className="flex items-center space-x-3 text-sky-400 mb-2">
            <ShieldCheck className="w-5 h-5" />
            <span className="text-xs font-bold uppercase tracking-wider">Multisig Custody Policy</span>
          </div>
          <div className="text-3xl font-extrabold text-white mt-2 font-mono">3-of-5 Safe</div>
          <span className="text-xs text-gray-400 block mt-1">Gnosis Safe hardware signers</span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between border-b border-[#222] pb-4 flex-wrap gap-4">
        <div className="flex items-center space-x-2">
          {["All", "Treasury Reserve", "Liquidity Pool", "Development Vesting"].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                filter === tab
                  ? "bg-dsm-card text-dsm-gold border border-dsm-gold/50 shadow-goldGlow"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        <span className="text-xs text-gray-500 font-mono">Smart Contract: DSMTimelock.sol</span>
      </div>

      {/* Timelock Cards List */}
      <div className="space-y-4">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="p-6 rounded-2xl bg-dsm-card border border-dsm-border hover:border-dsm-gold/40 transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
          >
            <div className="space-y-1.5">
              <div className="flex items-center space-x-2.5">
                <span className="text-xs font-bold uppercase tracking-wider text-dsm-gold bg-[#141414] px-2.5 py-0.5 rounded border border-dsm-gold/30 font-mono">
                  {item.category}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-950 text-emerald-400 border border-emerald-800">
                  {item.status}
                </span>
              </div>
              <h3 className="text-lg font-bold text-white">{item.label}</h3>
              <p className="text-xs text-gray-400 flex items-center space-x-1.5">
                <Clock className="w-3.5 h-3.5 text-dsm-gold" />
                <span>Unlock Target: <strong className="text-white">{item.unlockDate}</strong></span>
              </p>
              <p className="text-xs font-mono text-gray-500">Beneficiary: {item.beneficiary}</p>
            </div>

            <div className="flex items-center space-x-6 text-right">
              <div>
                <span className="text-xs text-gray-500 block uppercase">Locked Quantity</span>
                <span className="text-xl font-extrabold text-white font-mono">{item.amount}</span>
                <span className="text-xs text-dsm-gold block font-semibold">{item.percentageOfSupply} Supply</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Multisig Governance Rules */}
      <div className="p-6 sm:p-8 rounded-2xl bg-[#0e0e0e] border border-dsm-border space-y-4">
        <h3 className="text-lg font-bold text-white flex items-center space-x-2">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          <span>Multisig Governance & Anti-Theft Protocol</span>
        </h3>
        <p className="text-sm text-gray-400 leading-relaxed">
          No individual founder or team member holds single-key access to the Treasury or Liquidity pools.
          Every allocation transfer requires a minimum of 3 independent hardware wallet signatures
          (Ledger/Trezor) distributed across independent key custodians.
        </p>
      </div>
    </div>
  );
}
