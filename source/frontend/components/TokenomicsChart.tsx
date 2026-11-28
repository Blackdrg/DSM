"use client";

import React, { useState } from "react";
import { PieChart, Users, Droplets, Award, Code2, Landmark } from "lucide-react";

interface AllocationItem {
  id: string;
  name: string;
  percentage: number;
  amount: string;
  color: string;
  icon: any;
  description: string;
  purpose: string;
}

const ALLOCATIONS: AllocationItem[] = [
  {
    id: "public",
    name: "Public / Community",
    percentage: 45,
    amount: "450,000,000 DSM",
    color: "#D4AF37",
    icon: Users,
    description: "Broad ecosystem distribution, community rewards, and public drops.",
    purpose: "Ensures genuine decentralized ownership and wide organic distribution.",
  },
  {
    id: "liquidity",
    name: "Liquidity Pool",
    percentage: 20,
    amount: "200,000,000 DSM",
    color: "#F3E5AB",
    icon: Droplets,
    description: "Initial DEX pool liquidity paired with BNB (PancakeSwap).",
    purpose: "Guarantees market depth and trading stability with locked LP tokens.",
  },
  {
    id: "rewards",
    name: "Community Rewards",
    percentage: 15,
    amount: "150,000,000 DSM",
    color: "#E6CA65",
    icon: Award,
    description: "Contests, ambassador programs, engagement bounties, and campaign drops.",
    purpose: "Incentivizes active viral growth and community advocacy.",
  },
  {
    id: "development",
    name: "Development & Operations",
    percentage: 10,
    amount: "100,000,000 DSM",
    color: "#AA8C2C",
    icon: Code2,
    description: "Infrastructure, third-party audits, frontend hosting, and core engineering.",
    purpose: "Sustains long-term technical operations and independent reviews.",
  },
  {
    id: "treasury",
    name: "Treasury Reserve",
    percentage: 10,
    amount: "100,000,000 DSM",
    color: "#80661A",
    icon: Landmark,
    description: "Strategic partnerships, future centralized listings, and safety reserve.",
    purpose: "Safeguarded by multisig controls for ecosystem resilience.",
  },
];

export default function TokenomicsChart() {
  const [selected, setSelected] = useState<AllocationItem>(ALLOCATIONS[0]);

  return (
    <div className="bg-dsm-card border border-dsm-border rounded-2xl p-6 sm:p-8 gold-border-glow">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center space-x-2 text-xs font-semibold text-dsm-gold uppercase tracking-wider mb-1">
            <PieChart className="w-4 h-4" />
            <span>Mathematical Distribution</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-white">Transparent 1 Billion Allocation</h3>
        </div>
        <div className="px-3 py-1 rounded-full text-xs font-semibold bg-dsm-goldMuted text-dsm-gold border border-dsm-gold/30">
          0% Transfer Tax
        </div>
      </div>

      {/* Progress Bar Visualization */}
      <div className="h-6 w-full rounded-full bg-[#161616] overflow-hidden flex p-1 border border-[#262626] mb-8">
        {ALLOCATIONS.map((item) => (
          <div
            key={item.id}
            onClick={() => setSelected(item)}
            style={{
              width: `${item.percentage}%`,
              backgroundColor: item.color,
            }}
            title={`${item.name}: ${item.percentage}%`}
            className={`h-full cursor-pointer transition-all hover:brightness-125 first:rounded-l-full last:rounded-r-full ${
              selected.id === item.id ? "ring-2 ring-white scale-y-110" : ""
            }`}
          />
        ))}
      </div>

      {/* Allocation Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {ALLOCATIONS.map((item) => {
          const Icon = item.icon;
          const isSelected = selected.id === item.id;
          return (
            <div
              key={item.id}
              onClick={() => setSelected(item)}
              className={`p-4 rounded-xl cursor-pointer border transition-all ${
                isSelected
                  ? "bg-[#181818] border-dsm-gold shadow-goldGlow"
                  : "bg-[#0f0f0f] border-dsm-border hover:border-[#3a3a3a]"
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: `${item.color}25`, color: item.color }}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-lg font-bold text-white">{item.percentage}%</span>
              </div>
              <h4 className="text-sm font-semibold text-gray-200">{item.name}</h4>
              <p className="text-xs font-mono text-dsm-gold mt-1">{item.amount}</p>
            </div>
          );
        })}
      </div>

      {/* Detailed Selected Panel */}
      <div className="mt-8 p-6 rounded-xl bg-[#0c0c0c] border border-[#222] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <span className="text-xs uppercase tracking-wider text-dsm-gold font-semibold block mb-1">
            Selected Allocation: {selected.name} ({selected.percentage}%)
          </span>
          <p className="text-sm text-gray-300 max-w-2xl">{selected.description}</p>
          <p className="text-xs text-gray-500 mt-2">
            <span className="text-gray-400 font-medium">Strategic Rationale:</span> {selected.purpose}
          </p>
        </div>
        <div className="px-5 py-3 rounded-lg bg-black border border-dsm-border text-right min-w-[180px]">
          <span className="text-[11px] text-gray-500 block">Total Dedicated</span>
          <span className="text-lg font-bold text-white font-mono">{selected.amount}</span>
        </div>
      </div>
    </div>
  );
}
