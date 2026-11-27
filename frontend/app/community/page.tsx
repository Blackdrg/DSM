"use client";

import React from "react";
import { Send, Twitter, Globe, MessageSquare, Shield, Users, Sparkles, ExternalLink } from "lucide-react";
import { DSM_CONTRACT_ADDRESS, TARGET_NETWORK } from "../../config/network";

export default function CommunityPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto">
        <span className="text-xs font-semibold text-dsm-gold uppercase tracking-wider">
          Decentralized Community
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white mt-2">
          Join the <span className="gold-gradient-text">DSM Movement</span>
        </h1>
        <p className="text-gray-400 mt-4 text-base sm:text-lg">
          Connect with builders, supporters, and fellow meme enthusiasts. Participate in governance
          discussions and earn community campaign rewards.
        </p>
      </div>

      {/* Official Channel Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Telegram Card */}
        <div className="p-6 rounded-2xl bg-dsm-card border border-dsm-border hover:border-dsm-gold transition-all text-center">
          <div className="w-14 h-14 rounded-2xl bg-sky-500/10 border border-sky-500/30 text-sky-400 mx-auto flex items-center justify-center mb-4">
            <Send className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-white mb-1">Official Telegram</h3>
          <p className="text-xs text-gray-400 mb-6">
            Real-time community chat, AMA sessions, development updates, and announcements.
          </p>
          <a
            href="https://t.me"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center space-x-2 w-full py-2.5 rounded-xl bg-sky-500/20 text-sky-300 font-semibold text-xs hover:bg-sky-500/30 transition-colors"
          >
            <span>Join Telegram</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* X / Twitter Card */}
        <div className="p-6 rounded-2xl bg-dsm-card border border-dsm-border hover:border-dsm-gold transition-all text-center">
          <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/20 text-white mx-auto flex items-center justify-center mb-4">
            <Twitter className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-white mb-1">X (Twitter)</h3>
          <p className="text-xs text-gray-400 mb-6">
            Official announcements, meme competitions, campaign notices, and milestone celebrations.
          </p>
          <a
            href="https://x.com"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center space-x-2 w-full py-2.5 rounded-xl bg-white/10 text-white font-semibold text-xs hover:bg-white/20 transition-colors"
          >
            <span>Follow on X</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Governance Forum */}
        <div className="p-6 rounded-2xl bg-dsm-card border border-dsm-border hover:border-dsm-gold transition-all text-center">
          <div className="w-14 h-14 rounded-2xl bg-dsm-goldMuted border border-dsm-gold/30 text-dsm-gold mx-auto flex items-center justify-center mb-4">
            <MessageSquare className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-white mb-1">Advisory Governance</h3>
          <p className="text-xs text-gray-400 mb-6">
            Submit community proposals, debate roadmap priorities, and vote on future campaign ideas.
          </p>
          <div className="inline-flex items-center justify-center space-x-1.5 w-full py-2.5 rounded-xl bg-dsm-gold/20 text-dsm-gold font-semibold text-xs">
            <span>Snapshot Space (Phase 5)</span>
          </div>
        </div>
      </div>

      {/* Community Rules & Anti-Scam Notice */}
      <div className="p-6 sm:p-8 rounded-2xl bg-dsm-card border border-dsm-border space-y-4">
        <div className="flex items-center space-x-3 text-dsm-gold">
          <Shield className="w-5 h-5" />
          <h3 className="text-xl font-bold text-white">Community Guidelines & Anti-Scam Policy</h3>
        </div>
        <p className="text-sm text-gray-400 leading-relaxed">
          To maintain a safe, welcoming, and productive environment, all members must abide by the following standards:
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-gray-300">
          <div className="p-4 rounded-xl bg-[#0f0f0f] border border-[#222]">
            <strong className="text-white block mb-1">1. Admins Will Never DM First</strong>
            No official team member or moderator will ever message you privately requesting private keys, seed phrases, or funds.
          </div>
          <div className="p-4 rounded-xl bg-[#0f0f0f] border border-[#222]">
            <strong className="text-white block mb-1">2. Verify Contract Addresses</strong>
            Always confirm token addresses against official channels. Official contract on BSC Testnet:
            <span className="font-mono text-dsm-gold block mt-1 break-all">{DSM_CONTRACT_ADDRESS}</span>
          </div>
          <div className="p-4 rounded-xl bg-[#0f0f0f] border border-[#222]">
            <strong className="text-white block mb-1">3. Constructive Collaboration</strong>
            We encourage rigorous debate, creative memes, and technical proposals. Harassment, spam, and unverified rumors are strictly moderated.
          </div>
          <div className="p-4 rounded-xl bg-[#0f0f0f] border border-[#222]">
            <strong className="text-white block mb-1">4. Community Reward Eligibility</strong>
            Reward campaign distributions require verified proof of participation. Duplicate accounts and sybil attempts will be disqualified.
          </div>
        </div>
      </div>
    </div>
  );
}
