"use client";

import React from "react";
import { CheckCircle2, Clock, Calendar, ArrowRight } from "lucide-react";

interface Milestone {
  phase: string;
  title: string;
  duration: string;
  status: "Completed" | "In Progress" | "Planned";
  tasks: string[];
}

const MILESTONES: Milestone[] = [
  {
    phase: "Phase 1",
    title: "Foundation and Planning",
    duration: "Week 1",
    status: "Completed",
    tasks: [
      "Finalize DSM Coin scope and token specifications",
      "Approve 1,000,000,000 DSM tokenomics allocations",
      "Establish 5-wallet allocation model",
      "Establish Black and Gold visual identity",
      "Draft Architecture, Security, and Legal disclosures",
    ],
  },
  {
    phase: "Phase 2",
    title: "Smart Contract Development & Testing",
    duration: "Weeks 2–3",
    status: "Completed",
    tasks: [
      "Implement DSMToken.sol with OpenZeppelin 5.0.2",
      "Enforce constructor zero-address and uniqueness validation",
      "Hardhat test suite SC-01 through SC-16 implemented",
      "100% unit tests passing on Paris EVM target",
      "Zero-mint security invariant verified",
    ],
  },
  {
    phase: "Phase 3",
    title: "BNB Smart Chain Testnet Deployment",
    duration: "Week 3",
    status: "Completed",
    tasks: [
      "Configure Hardhat for BSC Testnet (Chain ID 97)",
      "Automated testnet deployment script (deploy-testnet.js)",
      "Safety checks for Chain ID 97 and distinct allocation wallets",
      "Deployment registry output to deployments/bscTestnet.json",
      "Contract verification and explorer testing",
    ],
  },
  {
    phase: "Phase 4",
    title: "Website & Web3 Integration",
    duration: "Weeks 4–5",
    status: "In Progress",
    tasks: [
      "Next.js 14 responsive Black & Gold Web3 portal",
      "Ethers.js v6 wallet provider integration (MetaMask/Trust)",
      "Live DSM balance queries and total supply inspection",
      "Automatic network validation with BSC Testnet switch prompt",
      "Comprehensive interactive tokenomics and roadmap explorer",
    ],
  },
  {
    phase: "Phase 5",
    title: "Community Development & Channels",
    duration: "Weeks 4–6",
    status: "Planned",
    tasks: [
      "Launch official Telegram and X (Twitter) channels",
      "Publish community rules, verified contract links, and disclaimers",
      "Interactive testnet community faucet & demonstrations",
      "Roll out community reward campaign guidelines",
    ],
  },
  {
    phase: "Phase 6",
    title: "Security & Legal Review",
    duration: "Weeks 6–7",
    status: "Planned",
    tasks: [
      "Third-party independent smart contract security review",
      "Finalize multisig cold-storage setup for Treasury & Dev wallets",
      "Indian VDA / legal compliance alignment",
      "Pre-launch checklist sign-off",
    ],
  },
  {
    phase: "Phase 7",
    title: "Mainnet Approval & Public Launch",
    duration: "Week 8 or later",
    status: "Planned",
    tasks: [
      "Explicit multi-stakeholder launch authorization",
      "Deploy DSMToken on BNB Smart Chain Mainnet (Chain ID 56)",
      "Add initial liquidity (₹10,000–₹20,000) on PancakeSwap",
      "Lock initial LP tokens and publish lock certificate",
    ],
  },
  {
    phase: "Phase 8",
    title: "Community Utility & Governance Growth",
    duration: "Ongoing",
    status: "Planned",
    tasks: [
      "Execute community reward campaigns",
      "Deploy off-chain snapshot advisory governance",
      "Evaluate peripheral on-chain voting contracts",
      "Public quarterly treasury transparency reports",
    ],
  },
];

export default function RoadmapPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto">
        <span className="text-xs font-semibold text-dsm-gold uppercase tracking-wider">
          Strategic Trajectory
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white mt-2">
          Technical & Community <span className="gold-gradient-text">Roadmap</span>
        </h1>
        <p className="text-gray-400 mt-4 text-base sm:text-lg">
          A disciplined, step-by-step progression from architecture to testnet, security verification,
          and public community governance.
        </p>
      </div>

      {/* Roadmap Timeline */}
      <div className="space-y-6">
        {MILESTONES.map((milestone, idx) => {
          const isDone = milestone.status === "Completed";
          const isInProgress = milestone.status === "In Progress";

          return (
            <div
              key={idx}
              className={`p-6 sm:p-8 rounded-2xl border transition-all ${
                isDone
                  ? "bg-dsm-card border-emerald-800/40"
                  : isInProgress
                  ? "bg-dsm-card border-dsm-gold shadow-goldGlow"
                  : "bg-[#0d0d0d] border-dsm-border opacity-80"
              }`}
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
                <div className="flex items-center space-x-3">
                  <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded bg-[#1f1f1f] text-dsm-gold border border-dsm-gold/20 font-mono">
                    {milestone.phase}
                  </span>
                  <h3 className="text-xl font-bold text-white">{milestone.title}</h3>
                </div>

                <div className="flex items-center space-x-3 text-xs">
                  <span className="text-gray-400 font-mono">{milestone.duration}</span>
                  <span
                    className={`px-3 py-1 rounded-full font-semibold ${
                      isDone
                        ? "bg-emerald-950 text-emerald-400 border border-emerald-800"
                        : isInProgress
                        ? "bg-dsm-goldMuted text-dsm-gold border border-dsm-gold/40 animate-pulse"
                        : "bg-gray-900 text-gray-500 border border-gray-800"
                    }`}
                  >
                    {milestone.status}
                  </span>
                </div>
              </div>

              <ul className="space-y-2 mt-4 text-sm text-gray-300">
                {milestone.tasks.map((task, tIdx) => (
                  <li key={tIdx} className="flex items-start space-x-2.5">
                    <CheckCircle2
                      className={`w-4 h-4 mt-0.5 flex-shrink-0 ${
                        isDone
                          ? "text-emerald-400"
                          : isInProgress
                          ? "text-dsm-gold"
                          : "text-gray-600"
                      }`}
                    />
                    <span>{task}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
