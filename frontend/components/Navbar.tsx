"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Shield, Coins, Menu, X, ExternalLink } from "lucide-react";
import WalletConnect from "./WalletConnect";
import { DSM_CONTRACT_ADDRESS, TARGET_NETWORK } from "../config/network";

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0a0a0a]/90 backdrop-blur-md border-b border-dsm-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo & Brand */}
          <Link href="/" className="flex items-center space-x-3 group">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-dsm-goldDark via-dsm-gold to-dsm-goldLight flex items-center justify-center shadow-goldGlow">
              <Coins className="w-6 h-6 text-black" />
            </div>
            <div>
              <span className="font-extrabold text-xl tracking-wider text-white group-hover:text-dsm-gold transition-colors">
                DSM <span className="text-dsm-gold">COIN</span>
              </span>
              <span className="block text-[10px] text-dsm-textMuted tracking-widest uppercase">
                BNB Smart Chain
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center space-x-8">
            <Link
              href="/"
              className="text-sm font-medium text-gray-300 hover:text-dsm-gold transition-colors"
            >
              Overview
            </Link>
            <Link
              href="/gold"
              className="text-sm font-semibold text-dsm-gold hover:text-dsm-goldLight transition-colors"
            >
              DSM Gold
            </Link>
            <Link
              href="/tokenomics"
              className="text-sm font-medium text-gray-300 hover:text-dsm-gold transition-colors"
            >
              Tokenomics
            </Link>
            <Link
              href="/roadmap"
              className="text-sm font-medium text-gray-300 hover:text-dsm-gold transition-colors"
            >
              Roadmap
            </Link>
            <Link
              href="/documentation"
              className="text-sm font-medium text-gray-300 hover:text-dsm-gold transition-colors"
            >
              Docs & Audit
            </Link>
            <Link
              href="/governance"
              className="text-sm font-medium text-gray-300 hover:text-dsm-gold transition-colors"
            >
              Governance
            </Link>
            <Link
              href="/treasury"
              className="text-sm font-medium text-gray-300 hover:text-dsm-gold transition-colors"
            >
              Treasury
            </Link>
            <Link
              href="/faucet"
              className="text-sm font-medium text-gray-300 hover:text-dsm-gold transition-colors"
            >
              Faucet & Rewards
            </Link>
            <Link
              href="/verify"
              className="text-sm font-medium text-gray-300 hover:text-dsm-gold transition-colors"
            >
              Verify
            </Link>
            <Link
              href="/status"
              className="text-sm font-medium text-gray-300 hover:text-dsm-gold transition-colors"
            >
              Status
            </Link>
            <Link
              href="/community"
              className="text-sm font-medium text-gray-300 hover:text-dsm-gold transition-colors"
            >
              Community
            </Link>
          </div>

          {/* Wallet Connection & BscScan Button */}
          <div className="hidden md:flex items-center space-x-4">
            <WalletConnect />
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center space-x-2">
            <WalletConnect />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg bg-dsm-card border border-dsm-border text-gray-400 hover:text-white"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-dsm-card border-b border-dsm-border px-4 pt-2 pb-6 space-y-3">
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-gray-200 hover:text-dsm-gold hover:bg-black/50"
          >
            Overview
          </Link>
          <Link
            href="/tokenomics"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-gray-200 hover:text-dsm-gold hover:bg-black/50"
          >
            Tokenomics
          </Link>
          <Link
            href="/roadmap"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-gray-200 hover:text-dsm-gold hover:bg-black/50"
          >
            Roadmap
          </Link>
          <Link
            href="/documentation"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-gray-200 hover:text-dsm-gold hover:bg-black/50"
          >
            Docs & Audit
          </Link>
          <Link
            href="/governance"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-gray-200 hover:text-dsm-gold hover:bg-black/50"
          >
            Governance
          </Link>
          <Link
            href="/treasury"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-gray-200 hover:text-dsm-gold hover:bg-black/50"
          >
            Treasury
          </Link>
          <Link
            href="/faucet"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-gray-200 hover:text-dsm-gold hover:bg-black/50"
          >
            Faucet & Rewards
          </Link>
          <Link
            href="/verify"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-gray-200 hover:text-dsm-gold hover:bg-black/50"
          >
            Contract Registry
          </Link>
          <Link
            href="/status"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-gray-200 hover:text-dsm-gold hover:bg-black/50"
          >
            System Status
          </Link>
          <Link
            href="/report-scam"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-red-300 hover:text-red-200 hover:bg-black/50"
          >
            Report Scam
          </Link>
          <Link
            href="/community"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-gray-200 hover:text-dsm-gold hover:bg-black/50"
          >
            Community
          </Link>
        </div>
      )}
    </nav>
  );
}
