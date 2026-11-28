"use client";

import React, { useState, useEffect } from "react";
import Hero from "../components/Hero";
import TokenBalance from "../components/TokenBalance";
import TokenomicsChart from "../components/TokenomicsChart";
import NetworkStatus from "../components/NetworkStatus";
import Link from "next/link";
import {
  ShieldCheck,
  Zap,
  Users,
  Compass,
  ArrowRight,
  Sparkles,
  Lock,
  Layers,
} from "lucide-react";

export default function HomePage() {
  const [chainId, setChainId] = useState<number | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && window.ethereum) {
      window.ethereum
        .request({ method: "eth_chainId" })
        .then((chain: string) => setChainId(parseInt(chain, 16)))
        .catch(console.error);

      const handleChainChanged = (chain: string) => {
        setChainId(parseInt(chain, 16));
      };
      window.ethereum.on("chainChanged", handleChainChanged);
      return () => {
        window.ethereum?.removeListener("chainChanged", handleChainChanged);
      };
    }
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
      {/* Network Alert (if connected to wrong chain) */}
      <NetworkStatus currentChainId={chainId} />

      {/* Hero Section */}
      <Hero />

      {/* Live On-Chain Data Section */}
      <TokenBalance />

      {/* Tokenomics Preview */}
      <TokenomicsChart />

      {/* Core Architectural Pillars */}
      <div>
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-semibold text-dsm-gold uppercase tracking-wider">
            Technical Foundations
          </span>
          <h2 className="text-3xl font-extrabold text-white mt-1">
            Engineered for Security & Decentralization
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-dsm-card border border-dsm-border hover:border-dsm-gold/50 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-dsm-goldMuted border border-dsm-gold/30 flex items-center justify-center mb-4">
              <Lock className="w-6 h-6 text-dsm-gold" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Immutable Supply</h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              Exactly 1,000,000,000 DSM minted at deployment to designated allocation wallets. Zero
              additional mint functions, zero hidden admin functions, and zero blacklists.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-dsm-card border border-dsm-border hover:border-dsm-gold/50 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-dsm-goldMuted border border-dsm-gold/30 flex items-center justify-center mb-4">
              <Zap className="w-6 h-6 text-dsm-gold" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">0% Frictionless Taxes</h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              Standard ERC-20 / BEP-20 transfer mechanics. No buy tax, no sell tax, and no wallet
              transfer tax. Full compatibility with all DEXs, routers, and DeFi contracts.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-dsm-card border border-dsm-border hover:border-dsm-gold/50 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-dsm-goldMuted border border-dsm-gold/30 flex items-center justify-center mb-4">
              <Users className="w-6 h-6 text-dsm-gold" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Community Governed</h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              45% dedicated to public and community distribution. Transparent off-chain advisory
              proposals transitioning toward decentralized on-chain voting.
            </p>
          </div>
        </div>
      </div>

      {/* Roadmap Teaser */}
      <div className="p-8 rounded-2xl bg-gradient-to-r from-[#141414] via-[#101010] to-[#141414] border border-dsm-border flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <span className="text-xs uppercase tracking-wider text-dsm-gold font-semibold">
            Roadmap Execution
          </span>
          <h3 className="text-2xl font-bold text-white mt-1">Phased Evolution & Growth</h3>
          <p className="text-sm text-gray-400 max-w-xl mt-2">
            From smart contract validation and testnet deployment to community campaigns, security audits,
            and approved mainnet launch.
          </p>
        </div>
        <Link
          href="/roadmap"
          className="px-6 py-3 rounded-xl bg-dsm-card border border-dsm-gold/40 text-white font-semibold text-sm hover:border-dsm-gold hover:bg-[#1a1a1a] flex items-center space-x-2 whitespace-nowrap transition-all"
        >
          <span>View Full Roadmap</span>
          <ArrowRight className="w-4 h-4 text-dsm-gold" />
        </Link>
      </div>
    </div>
  );
}
