import React from "react";
import Link from "next/link";
import { Coins, Shield, ExternalLink, Heart } from "lucide-react";
import { DSM_CONTRACT_ADDRESS, TARGET_NETWORK } from "../config/network";

export default function Footer() {
  return (
    <footer className="bg-[#070707] border-t border-dsm-border mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-dsm-goldDark via-dsm-gold to-dsm-goldLight flex items-center justify-center">
                <Coins className="w-5 h-5 text-black" />
              </div>
              <span className="font-bold text-lg text-white">
                DSM <span className="text-dsm-gold">COIN</span>
              </span>
            </div>
            <p className="mt-4 text-sm text-gray-400 max-w-md leading-relaxed">
              DSM Coin is a community-driven digital token on BNB Smart Chain. Designed with a
              fixed 1 Billion supply, 0% transfer taxes, and transparent allocations for community,
              rewards, liquidity, and ecosystem growth.
            </p>
            <div className="mt-4 text-xs text-gray-500 font-mono">
              Contract (BSC Testnet):{" "}
              <a
                href={`${TARGET_NETWORK.explorerUrl}/token/${DSM_CONTRACT_ADDRESS}`}
                target="_blank"
                rel="noreferrer"
                className="text-dsm-gold hover:underline"
              >
                {DSM_CONTRACT_ADDRESS}
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Ecosystem
            </h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <Link href="/tokenomics" className="hover:text-dsm-gold transition-colors">
                  Tokenomics
                </Link>
              </li>
              <li>
                <Link href="/roadmap" className="hover:text-dsm-gold transition-colors">
                  Roadmap & Phases
                </Link>
              </li>
              <li>
                <Link href="/documentation" className="hover:text-dsm-gold transition-colors">
                  Technical Docs & Audit
                </Link>
              </li>
              <li>
                <Link href="/community" className="hover:text-dsm-gold transition-colors">
                  Official Channels
                </Link>
              </li>
            </ul>
          </div>

          {/* Verification & Legal */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Transparency
            </h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <Link href="/verify" className="hover:text-dsm-gold transition-colors">
                  Official Contract Registry
                </Link>
              </li>
              <li>
                <Link href="/status" className="hover:text-dsm-gold transition-colors">
                  System Health & Telemetry
                </Link>
              </li>
              <li>
                <Link href="/report-scam" className="hover:text-red-400 transition-colors">
                  Report a Scam / Phishing
                </Link>
              </li>
              <li>
                <a
                  href={`${TARGET_NETWORK.explorerUrl}/token/${DSM_CONTRACT_ADDRESS}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center space-x-1 hover:text-dsm-gold"
                >
                  <span>BscScan Explorer</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </li>
              <li>
                <Link href="/documentation#security" className="hover:text-dsm-gold">
                  Security Architecture
                </Link>
              </li>
              <li>
                <Link href="/documentation#legal" className="hover:text-dsm-gold">
                  Risk & VDA Disclosures
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-[#1f1f1f] flex flex-col md:flex-row items-center justify-between text-xs text-gray-500">
          <p>© {new Date().getFullYear()} DSM Coin Project. All rights reserved.</p>
          <p className="mt-2 md:mt-0 flex items-center">
            Built with integrity for the decentralized community.
          </p>
        </div>
      </div>
    </footer>
  );
}
