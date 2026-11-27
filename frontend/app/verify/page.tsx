"use client";

import React from "react";
import { ShieldCheck, ExternalLink, Copy, Check, AlertTriangle, Lock, Award, FileCode } from "lucide-react";
import {
  DSM_CONTRACT_ADDRESS,
  DSM_REWARDS_ADDRESS,
  DSM_GOVERNANCE_ADDRESS,
  DSM_TIMELOCK_ADDRESS,
  TARGET_NETWORK,
} from "../../config/network";

interface ContractEntry {
  name: string;
  role: string;
  address: string;
  txHash: string;
  compiler: string;
  invariants: string[];
}

const VERIFIED_CONTRACTS: ContractEntry[] = [
  {
    name: "DSMToken.sol",
    role: "Core ERC-20 / BEP-20 Fixed Supply Token",
    address: DSM_CONTRACT_ADDRESS,
    txHash: "0xeff363ef9c88ac57ee6cc9c4ee94dd08604e1154ae17f52892deb756c74e020b",
    compiler: "Solidity 0.8.24 (Paris EVM, 200 runs)",
    invariants: [
      "Exactly 1,000,000,000 DSM capped supply",
      "Zero post-deployment mint functions",
      "Zero buy/sell/transfer taxes (0%)",
      "No owner / blacklist / pause privileges",
    ],
  },
  {
    name: "DSMRewards.sol",
    role: "Community Bounty Vault & Claim Distributor",
    address: DSM_REWARDS_ADDRESS,
    txHash: "0x93dea00907816bd5d83ca5396f167d10d71667a6d9f32ccf74fd06dafb4f71a2",
    compiler: "Solidity 0.8.24 (Paris EVM, 200 runs)",
    invariants: [
      "Mathematical reserve tracking (totalReservedRewards)",
      "Cannot over-commit tokens beyond contract balance",
      "Emergency recoveries cannot drain active campaign reserves",
      "Duplicate claim prevention with ReentrancyGuard",
    ],
  },
  {
    name: "DSMGovernance.sol",
    role: "Decentralized On-Chain Voting & Quorum Engine",
    address: DSM_GOVERNANCE_ADDRESS,
    txHash: "0x25bf51ed2850f3cba78c83c3ce822d382082be6211b3baafc34cef469922f7e5",
    compiler: "Solidity 0.8.24 (Paris EVM, 200 runs)",
    invariants: [
      "100,000 DSM proposal creation threshold",
      "5,000,000 DSM minimum quorum required to pass",
      "3-day strict voting duration window",
      "Proposer proposal cancellation safeguard",
    ],
  },
  {
    name: "DSMTimelock.sol",
    role: "Custodial Treasury & Development Time-Lock Vault",
    address: DSM_TIMELOCK_ADDRESS,
    txHash: "0xb065bfe468df9fcd465583fa04ee20c763a015fef647646f0a27aaf9cd1440fb",
    compiler: "Solidity 0.8.24 (Paris EVM, 200 runs)",
    invariants: [
      "Zero early withdrawal before mathematical deadline",
      "Release restricted strictly to designated beneficiary",
      "Immutable lock schedule creation (no schedule altering)",
      "Isolated multi-schedule accounting",
    ],
  },
];

export default function VerifyPage() {
  const [copiedAddress, setCopiedAddress] = React.useState<string | null>(null);

  const handleCopy = (address: string) => {
    navigator.clipboard.writeText(address);
    setCopiedAddress(address);
    setTimeout(() => setCopiedAddress(null), 2000);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto">
        <span className="text-xs font-semibold text-dsm-gold uppercase tracking-wider">
          Trust & Authenticity
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white mt-2">
          Official <span className="gold-gradient-text">Contract Registry</span>
        </h1>
        <p className="text-gray-400 mt-4 text-base">
          Always verify smart contract addresses against this official registry before interacting,
          approving token allowances, or submitting transactions.
        </p>
      </div>

      {/* Security Advisory */}
      <div className="p-4 rounded-xl bg-amber-950/40 border border-amber-600/50 text-xs text-amber-200 flex items-start space-x-3">
        <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <strong className="text-amber-300 block">Anti-Phishing Guarantee:</strong>
          <span>
            The DSM Coin team will <strong>NEVER</strong> direct message you first, ask for your private
            keys or seed phrases, or ask you to send funds to unlisted addresses. Report any suspicious
            accounts immediately.
          </span>
        </div>
      </div>

      {/* Contract Cards */}
      <div className="space-y-6">
        {VERIFIED_CONTRACTS.map((contract) => (
          <div
            key={contract.name}
            className="p-6 sm:p-8 rounded-2xl bg-dsm-card border border-dsm-border hover:border-dsm-gold/40 transition-all gold-border-glow space-y-4"
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center space-x-2">
                  <h3 className="text-xl font-bold text-white">{contract.name}</h3>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-950 text-emerald-400 border border-emerald-800">
                    Verified
                  </span>
                </div>
                <p className="text-xs text-dsm-gold font-medium mt-0.5">{contract.role}</p>
              </div>

              <a
                href={`${TARGET_NETWORK.explorerUrl}/address/${contract.address}`}
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-1.5 rounded-lg bg-[#141414] border border-[#2d2d2d] text-gray-300 hover:text-white flex items-center space-x-1.5 text-xs transition-colors"
              >
                <span>BscScan Registry</span>
                <ExternalLink className="w-3.5 h-3.5 text-dsm-gold" />
              </a>
            </div>

            {/* Address bar */}
            <div className="p-3.5 rounded-xl bg-[#090909] border border-[#1f1f1f] flex items-center justify-between font-mono text-xs text-gray-300 gap-2">
              <span className="truncate text-white">{contract.address}</span>
              <button
                onClick={() => handleCopy(contract.address)}
                className="p-1.5 rounded-lg bg-[#1a1a1a] hover:bg-[#252525] text-gray-400 hover:text-white transition-colors flex-shrink-0"
                title="Copy address"
              >
                {copiedAddress === contract.address ? (
                  <Check className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            </div>

            {/* Invariants Grid */}
            <div>
              <span className="text-[11px] text-gray-500 uppercase tracking-wider font-semibold block mb-2">
                Audited Security Invariants:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-300">
                {contract.invariants.map((inv, idx) => (
                  <div key={idx} className="flex items-center space-x-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                    <span>{inv}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-[#1a1a1a] flex flex-col sm:flex-row items-start sm:items-center justify-between text-[11px] text-gray-500 gap-2">
              <span>Compiler: {contract.compiler}</span>
              <span>Deploy Tx: {contract.txHash.slice(0, 16)}...</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
