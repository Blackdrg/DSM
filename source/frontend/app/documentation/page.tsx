"use client";

import React from "react";
import { ShieldCheck, FileText, Scale, Lock, ExternalLink, AlertTriangle } from "lucide-react";
import { DSM_CONTRACT_ADDRESS, TARGET_NETWORK } from "../../config/network";

export default function DocumentationPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto">
        <span className="text-xs font-semibold text-dsm-gold uppercase tracking-wider">
          Transparency & Verification
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white mt-2">
          Technical <span className="gold-gradient-text">Documentation</span> & Audit
        </h1>
        <p className="text-gray-400 mt-4 text-base sm:text-lg">
          Complete architectural specifications, smart contract invariant guarantees, security models,
          and regulatory disclosures.
        </p>
      </div>

      {/* Contract Verification Box */}
      <div className="p-6 sm:p-8 rounded-2xl bg-dsm-card border border-dsm-gold/40 gold-border-glow">
        <div className="flex items-center space-x-3 mb-4">
          <ShieldCheck className="w-6 h-6 text-emerald-400" />
          <h2 className="text-xl font-bold text-white">Verified Smart Contract Source</h2>
        </div>
        <p className="text-sm text-gray-300 leading-relaxed mb-4">
          The DSM Coin smart contract is built with Solidity <code className="text-dsm-gold">0.8.24</code> and
          OpenZeppelin Contracts <code className="text-dsm-gold">5.0.2</code>. The source code has been verified on
          the BNB Smart Chain testnet.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono bg-black/60 p-4 rounded-xl border border-[#222]">
          <div>
            <span className="text-gray-500 block">Contract Address</span>
            <span className="text-white break-all">{DSM_CONTRACT_ADDRESS}</span>
          </div>
          <div>
            <span className="text-gray-500 block">Compiler Target</span>
            <span className="text-white">solc 0.8.24 (optimizer: 200 runs)</span>
          </div>
          <div>
            <span className="text-gray-500 block">Base Standard</span>
            <span className="text-white">ERC-20 / BEP-20 (Fixed Supply)</span>
          </div>
          <div>
            <span className="text-gray-500 block">Explorer Verification</span>
            <a
              href={`${TARGET_NETWORK.explorerUrl}/token/${DSM_CONTRACT_ADDRESS}`}
              target="_blank"
              rel="noreferrer"
              className="text-dsm-gold hover:underline inline-flex items-center space-x-1"
            >
              <span>View BscScan Registry</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>

      {/* Section 1: Security Engineering */}
      <div id="security" className="p-6 sm:p-8 rounded-2xl bg-dsm-card border border-dsm-border space-y-4">
        <div className="flex items-center space-x-3 text-dsm-gold">
          <Lock className="w-5 h-5" />
          <h3 className="text-xl font-bold text-white">Smart Contract Security Invariants</h3>
        </div>
        <p className="text-sm text-gray-400 leading-relaxed">
          The DSM contract strictly avoids all dangerous centralization patterns common in meme tokens:
        </p>
        <ul className="space-y-3 text-sm text-gray-300">
          <li className="p-3 rounded-lg bg-[#111] border border-[#222]">
            <strong className="text-white">No Minting Capability:</strong> The total supply of 1,000,000,000 DSM
            is minted exclusively within the constructor during initialization. No external or internal mint
            functions exist in the contract.
          </li>
          <li className="p-3 rounded-lg bg-[#111] border border-[#222]">
            <strong className="text-white">Zero Transfer Tax:</strong> Transfers execute standard EVM balance
            subtraction and addition without fee deductions, marketing splits, or automated liquidity taps.
          </li>
          <li className="p-3 rounded-lg bg-[#111] border border-[#222]">
            <strong className="text-white">No Blacklist or Pause Mechanism:</strong> Token holders enjoy
            unrestricted peer-to-peer and decentralized exchange transfers.
          </li>
          <li className="p-3 rounded-lg bg-[#111] border border-[#222]">
            <strong className="text-white">Constructor Input Validation:</strong> Enforces that zero addresses
            and duplicate recipient addresses revert immediately with custom gas-efficient errors (<code className="text-dsm-gold">InvalidZeroAddress</code>, <code className="text-dsm-gold">DuplicateRecipientAddress</code>).
          </li>
        </ul>
      </div>

      {/* Section 2: Automated Unit Testing Suite */}
      <div className="p-6 sm:p-8 rounded-2xl bg-dsm-card border border-dsm-border space-y-4">
        <div className="flex items-center space-x-3 text-dsm-gold">
          <FileText className="w-5 h-5" />
          <h3 className="text-xl font-bold text-white">Automated Test Matrix (SC-01 to SC-16)</h3>
        </div>
        <p className="text-sm text-gray-400">
          All 16 specified functional and security tests run automatically via Hardhat and Mocha/Chai:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          {[
            "SC-01: Name validation ('DSM Coin')",
            "SC-02: Symbol validation ('DSM')",
            "SC-03: Decimals validation (18)",
            "SC-04: Total supply cap (1,000,000,000 DSM)",
            "SC-05: Public allocation (450M DSM)",
            "SC-06: Liquidity allocation (200M DSM)",
            "SC-07: Community rewards allocation (150M DSM)",
            "SC-08: Development allocation (100M DSM)",
            "SC-09: Treasury allocation (100M DSM)",
            "SC-10: Standard ERC-20 transfer & events",
            "SC-11: Standard ERC-20 approval & events",
            "SC-12: TransferFrom allowance mechanics",
            "SC-13: Revert on zero recipient address",
            "SC-14: Revert on duplicate recipient",
            "SC-15: Immunity against extra minting",
            "SC-16: Zero backdoor owner privileges",
          ].map((item, idx) => (
            <div key={idx} className="p-2.5 rounded-lg bg-[#0e0e0e] border border-[#222] flex items-center space-x-2 text-gray-300">
              <span className="text-emerald-400 font-bold">✓</span>
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Section 3: Legal Disclosures */}
      <div id="legal" className="p-6 sm:p-8 rounded-2xl bg-dsm-card border border-amber-900/40 space-y-4">
        <div className="flex items-center space-x-3 text-amber-400">
          <AlertTriangle className="w-5 h-5" />
          <h3 className="text-xl font-bold text-white">Legal, Regulatory & Risk Notice</h3>
        </div>
        <div className="text-sm text-gray-400 space-y-3 leading-relaxed">
          <p>
            <strong>Nature of Token:</strong> DSM Coin is a community-driven digital meme token and ecosystem utility
            token. DSM does not represent an equity security, debenture, partnership, or collective investment scheme.
            Holding DSM does not entitle holders to dividends, company shares, or promised financial yield.
          </p>
          <p>
            <strong>Indian Virtual Digital Asset (VDA) Compliance:</strong> In India, Virtual Digital Assets are
            subject to a flat 30% tax on net profits (Section 115BBH) and 1% TDS on transactions (Section 194S) under
            the Income Tax Act, 1961. Participants are personally responsible for reporting and paying all applicable taxes.
          </p>
          <p>
            <strong>Market Risk:</strong> Cryptocurrency markets entail high volatility and capital risk. Never trade or
            contribute funds you cannot afford to lose entirely.
          </p>
        </div>
      </div>
    </div>
  );
}
