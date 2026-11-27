"use client";

import React from "react";
import TokenomicsChart from "../../components/TokenomicsChart";
import { CheckCircle2, Shield, DollarSign, Wallet } from "lucide-react";

export default function TokenomicsPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto">
        <span className="text-xs font-semibold text-dsm-gold uppercase tracking-wider">
          Token Economics
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white mt-2">
          DSM Coin <span className="gold-gradient-text">Tokenomics</span>
        </h1>
        <p className="text-gray-400 mt-4 text-base sm:text-lg">
          Deterministic 1,000,000,000 DSM total supply. Fixed upon deployment, distributed across five
          audited recipient wallets, with 0% transaction taxes.
        </p>
      </div>

      {/* Main Interactive Chart Component */}
      <TokenomicsChart />

      {/* Numerical Metrics Table */}
      <div className="bg-dsm-card border border-dsm-border rounded-2xl p-6 sm:p-8">
        <h3 className="text-xl font-bold text-white mb-6">Allocation Specification Table</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-300">
            <thead className="bg-[#141414] text-xs uppercase text-gray-400 border-b border-[#252525]">
              <tr>
                <th className="py-3 px-4">Allocation Category</th>
                <th className="py-3 px-4">Share</th>
                <th className="py-3 px-4">DSM Quantity</th>
                <th className="py-3 px-4">Base Units (18 Decimals)</th>
                <th className="py-3 px-4">Custody Standard</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1e1e1e]">
              <tr>
                <td className="py-4 px-4 font-semibold text-white">Public / Community</td>
                <td className="py-4 px-4 text-dsm-gold font-bold">45%</td>
                <td className="py-4 px-4 font-mono">450,000,000 DSM</td>
                <td className="py-4 px-4 font-mono text-xs text-gray-500">450,000,000 × 10¹⁸</td>
                <td className="py-4 px-4 text-xs text-gray-400">Community Multisig / Airdrop Distributor</td>
              </tr>
              <tr>
                <td className="py-4 px-4 font-semibold text-white">Liquidity Pool</td>
                <td className="py-4 px-4 text-dsm-gold font-bold">20%</td>
                <td className="py-4 px-4 font-mono">200,000,000 DSM</td>
                <td className="py-4 px-4 font-mono text-xs text-gray-500">200,000,000 × 10¹⁸</td>
                <td className="py-4 px-4 text-xs text-gray-400">PancakeSwap LP (Tokens to be locked)</td>
              </tr>
              <tr>
                <td className="py-4 px-4 font-semibold text-white">Community Rewards</td>
                <td className="py-4 px-4 text-dsm-gold font-bold">15%</td>
                <td className="py-4 px-4 font-mono">150,000,000 DSM</td>
                <td className="py-4 px-4 font-mono text-xs text-gray-500">150,000,000 × 10¹⁸</td>
                <td className="py-4 px-4 text-xs text-gray-400">Dedicated Campaign Rewards Wallet</td>
              </tr>
              <tr>
                <td className="py-4 px-4 font-semibold text-white">Development / Operations</td>
                <td className="py-4 px-4 text-dsm-gold font-bold">10%</td>
                <td className="py-4 px-4 font-mono">100,000,000 DSM</td>
                <td className="py-4 px-4 font-mono text-xs text-gray-500">100,000,000 × 10¹⁸</td>
                <td className="py-4 px-4 text-xs text-gray-400">Core Engineering Multisig</td>
              </tr>
              <tr>
                <td className="py-4 px-4 font-semibold text-white">Treasury Reserve</td>
                <td className="py-4 px-4 text-dsm-gold font-bold">10%</td>
                <td className="py-4 px-4 font-mono">100,000,000 DSM</td>
                <td className="py-4 px-4 font-mono text-xs text-gray-500">100,000,000 × 10¹⁸</td>
                <td className="py-4 px-4 text-xs text-gray-400">Time-locked Governance Reserve</td>
              </tr>
            </tbody>
            <tfoot>
              <tr className="bg-[#121212] font-bold text-white border-t border-[#2d2d2d]">
                <td className="py-4 px-4">Total Fixed Cap</td>
                <td className="py-4 px-4 text-dsm-gold">100%</td>
                <td className="py-4 px-4 font-mono">1,000,000,000 DSM</td>
                <td className="py-4 px-4 font-mono text-xs text-dsm-gold">10²⁷ Base Units</td>
                <td className="py-4 px-4 text-xs text-emerald-400">100% Deterministic</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Liquidity & Budget Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-dsm-card border border-dsm-border">
          <div className="flex items-center space-x-3 mb-4">
            <DollarSign className="w-5 h-5 text-dsm-gold" />
            <h4 className="text-lg font-bold text-white">Budget & Planning Alignment</h4>
          </div>
          <p className="text-sm text-gray-400 leading-relaxed mb-4">
            Initial planning budget is projected at ₹25,000–₹1,00,000, with dedicated initial liquidity of
            ₹10,000–₹20,000 paired on BNB Smart Chain.
          </p>
          <ul className="space-y-2 text-xs text-gray-300">
            <li className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Initial DEX Liquidity: ₹10,000–₹20,000 paired with BNB</span>
            </li>
            <li className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Domain, Hosting & Infrastructure: ₹2,000–₹5,000</span>
            </li>
            <li className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Independent Security Review: ₹10,000–₹40,000+</span>
            </li>
          </ul>
        </div>

        <div className="p-6 rounded-2xl bg-dsm-card border border-dsm-border">
          <div className="flex items-center space-x-3 mb-4">
            <Shield className="w-5 h-5 text-dsm-gold" />
            <h4 className="text-lg font-bold text-white">Anti-Rug & Custody Guarantees</h4>
          </div>
          <p className="text-sm text-gray-400 leading-relaxed mb-4">
            The smart contract prevents common vulnerabilities by omitting all minting, blacklist, and
            tax modifications post-deployment.
          </p>
          <ul className="space-y-2 text-xs text-gray-300">
            <li className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>No mint() function exists in the compiled bytecode</span>
            </li>
            <li className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>No blacklisting or address freezing functions</span>
            </li>
            <li className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>No admin fee split or hidden transaction taxes</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
