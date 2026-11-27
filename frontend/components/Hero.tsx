"use client";

import React from "react";
import Link from "next/link";
import { ShieldCheck, Flame, ArrowRight, BookOpen, ExternalLink, Sparkles } from "lucide-react";
import { DSM_CONTRACT_ADDRESS, TARGET_NETWORK } from "../config/network";

export default function Hero() {
  return (
    <div className="relative pt-12 pb-20 overflow-hidden">
      {/* Background Ambient Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-dsm-gold/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-4xl mx-auto text-center relative z-10 px-4">
        {/* Pill Tag */}
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-dsm-goldMuted border border-dsm-gold/40 text-dsm-gold text-xs font-semibold tracking-wide uppercase mb-6 animate-pulse">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Community Meme Coin with Real Governance & Utility</span>
        </div>

        {/* Hero Title */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-tight">
          The Premier <span className="gold-gradient-text">Black & Gold</span> Token on BNB Chain
        </h1>

        {/* Hero Description */}
        <p className="mt-6 text-base sm:text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed">
          DSM Coin unites transparent tokenomics, fixed 1,000,000,000 supply, zero transfer tax, and
          decentralized community rewards. Built for the community, verified on-chain.
        </p>

        {/* Quick Spec Highlights */}
        <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto text-left">
          <div className="p-3.5 rounded-xl bg-dsm-card border border-dsm-border">
            <span className="text-[11px] text-gray-500 uppercase block">Chain</span>
            <span className="text-sm font-bold text-white">BNB Smart Chain</span>
          </div>
          <div className="p-3.5 rounded-xl bg-dsm-card border border-dsm-border">
            <span className="text-[11px] text-gray-500 uppercase block">Total Supply</span>
            <span className="text-sm font-bold text-dsm-gold">1,000,000,000</span>
          </div>
          <div className="p-3.5 rounded-xl bg-dsm-card border border-dsm-border">
            <span className="text-[11px] text-gray-500 uppercase block">Transfer Tax</span>
            <span className="text-sm font-bold text-emerald-400">0% Always</span>
          </div>
          <div className="p-3.5 rounded-xl bg-dsm-card border border-dsm-border">
            <span className="text-[11px] text-gray-500 uppercase block">Contract Audit</span>
            <span className="text-sm font-bold text-white flex items-center space-x-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Verified</span>
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/tokenomics"
            className="w-full sm:w-auto px-7 py-3.5 rounded-xl font-bold text-sm bg-gradient-to-r from-dsm-gold via-dsm-goldLight to-dsm-gold text-black flex items-center justify-center space-x-2 shadow-goldGlow hover:scale-105 transition-all"
          >
            <span>Explore Tokenomics</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <a
            href={`${TARGET_NETWORK.explorerUrl}/token/${DSM_CONTRACT_ADDRESS}`}
            target="_blank"
            rel="noreferrer"
            className="w-full sm:w-auto px-7 py-3.5 rounded-xl font-semibold text-sm bg-dsm-card hover:bg-[#1a1a1a] border border-dsm-border text-gray-200 flex items-center justify-center space-x-2 transition-colors"
          >
            <span>View Contract on BscScan</span>
            <ExternalLink className="w-4 h-4 text-dsm-gold" />
          </a>
          <Link
            href="/documentation"
            className="w-full sm:w-auto px-7 py-3.5 rounded-xl font-semibold text-sm bg-transparent hover:bg-white/5 border border-gray-800 text-gray-300 flex items-center justify-center space-x-2 transition-colors"
          >
            <BookOpen className="w-4 h-4" />
            <span>Documentation</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
