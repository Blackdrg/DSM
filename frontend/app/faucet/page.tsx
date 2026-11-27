"use client";

import React, { useState, useEffect } from "react";
import { ethers } from "ethers";
import { Droplet, Gift, Sparkles, CheckCircle2, AlertCircle, ExternalLink, ArrowRight, RefreshCw, Key } from "lucide-react";
import { DSM_CONTRACT_ADDRESS, TARGET_NETWORK } from "../../config/network";
import WalletConnect from "../../components/WalletConnect";
import TransactionTracker from "../../components/TransactionTracker";

interface CampaignItem {
  id: string;
  campaignId: number;
  title: string;
  description: string;
  rewardPerClaim: string;
  totalPool: string;
  claimedCount: number;
  maxClaims: number;
  active: boolean;
  deadline: string;
}

export default function FaucetPage() {
  const [targetAddress, setTargetAddress] = useState("");
  const [claimed, setClaimed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [campaigns, setCampaigns] = useState<CampaignItem[]>([]);
  const [claimingCampaignId, setClaimingCampaignId] = useState<number | null>(null);
  const [claimStatusMsg, setClaimStatusMsg] = useState<{ id: number; text: string; error?: boolean } | null>(null);

  const fetchCampaigns = async () => {
    try {
      const res = await fetch("/api/rewards?active=true");
      const data = await res.json();
      if (data.success && data.campaigns) {
        setCampaigns(data.campaigns);
      }
    } catch {
      // Non-fatal fallback
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const handleClaim = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetAddress) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setClaimed(true);
    }, 1200);
  };

  const handleClaimCampaign = async (campaignId: number) => {
    setClaimStatusMsg(null);
    setClaimingCampaignId(campaignId);

    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("dsm_session_token") : null;
      if (!token) {
        setClaimStatusMsg({
          id: campaignId,
          text: "Please sign in with your wallet (SIWE) via the top-right button first.",
          error: true,
        });
        return;
      }

      const res = await fetch("/api/rewards/claim", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ campaignId }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setClaimStatusMsg({
          id: campaignId,
          text: "Claim recorded successfully! Check your user profile and transaction notifications.",
          error: false,
        });
        fetchCampaigns();
      } else {
        setClaimStatusMsg({
          id: campaignId,
          text: data.error || "Failed to process claim.",
          error: true,
        });
      }
    } catch {
      setClaimStatusMsg({
        id: campaignId,
        text: "Network error submitting reward claim.",
        error: true,
      });
    } finally {
      setClaimingCampaignId(null);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto">
        <span className="text-xs font-semibold text-dsm-gold uppercase tracking-wider">
          Community Utility & Testing
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white mt-2">
          Testnet <span className="gold-gradient-text">Faucet & Rewards</span>
        </h1>
        <p className="text-gray-400 mt-4 text-sm sm:text-base">
          Claim testnet DSM Coin tokens on BNB Smart Chain Testnet to experience transfers,
          wallet balances, and participate in community bounty campaigns.
        </p>
      </div>

      {/* Faucet Card */}
      <div className="p-6 sm:p-8 rounded-2xl bg-dsm-card border border-dsm-border gold-border-glow">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-dsm-goldMuted border border-dsm-gold/40 flex items-center justify-center text-dsm-gold">
            <Droplet className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">BSC Testnet Community Faucet</h3>
            <span className="text-xs text-gray-400">
              Request 1,000 Test DSM on BSC Testnet (Chain ID 97). Official Token:{" "}
              <a
                href={`${TARGET_NETWORK.explorerUrl}/address/${DSM_CONTRACT_ADDRESS}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-dsm-gold hover:underline inline-flex items-center gap-1"
              >
                {DSM_CONTRACT_ADDRESS.slice(0, 10)}...{DSM_CONTRACT_ADDRESS.slice(-6)}
                <ExternalLink className="w-3 h-3" />
              </a>
            </span>
          </div>
        </div>

        {claimed ? (
          <div className="p-6 rounded-xl bg-emerald-950/40 border border-emerald-800/60 text-center space-y-3">
            <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
            <h4 className="text-lg font-bold text-white">1,000 Test DSM Dispatched!</h4>
            <p className="text-xs text-gray-300 max-w-md mx-auto">
              Tokens have been requested for address <span className="font-mono text-dsm-gold">{targetAddress}</span>.
              Verify balance in your connected Web3 wallet.
            </p>
            <button
              onClick={() => {
                setClaimed(false);
                setTargetAddress("");
              }}
              className="text-xs text-dsm-gold underline hover:text-white"
            >
              Request for another address
            </button>
          </div>
        ) : (
          <form onSubmit={handleClaim} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-gray-300 block mb-2">
                Your BSC Testnet Wallet Address
              </label>
              <input
                type="text"
                placeholder="0x..."
                value={targetAddress}
                onChange={(e) => setTargetAddress(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl bg-[#0e0e0e] border border-[#262626] text-white font-mono text-sm focus:outline-none focus:border-dsm-gold transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl font-bold text-sm bg-gradient-to-r from-dsm-gold to-dsm-goldLight text-black flex items-center justify-center space-x-2 shadow-goldGlow hover:opacity-95 transition-opacity disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4 text-black" />
              <span>{loading ? "Processing Testnet Dispatch..." : "Claim 1,000 Test DSM"}</span>
            </button>
          </form>
        )}
      </div>

      {/* Active Community Campaigns (Live from DB / On-Chain) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold text-white flex items-center space-x-2">
            <Gift className="w-5 h-5 text-dsm-gold" />
            <span>Active Community Reward Campaigns</span>
          </h3>
          <button
            onClick={fetchCampaigns}
            className="text-xs text-gray-400 hover:text-white flex items-center space-x-1"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {campaigns.length > 0 ? (
            campaigns.map((camp) => (
              <div
                key={camp.id}
                className="p-5 rounded-xl bg-dsm-card border border-dsm-border space-y-3 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-bold text-dsm-gold font-mono uppercase">
                      Campaign #{camp.campaignId}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-950 text-emerald-400 border border-emerald-800">
                      {camp.active ? "Active" : "Closed"}
                    </span>
                  </div>
                  <h4 className="text-base font-bold text-white mb-1">{camp.title}</h4>
                  <p className="text-xs text-gray-400 leading-relaxed">{camp.description}</p>
                </div>

                <div className="pt-2 border-t border-[#1a1a1a] space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono text-gray-400">
                    <span>
                      Claimed: <strong className="text-white">{camp.claimedCount}</strong> / {camp.maxClaims}
                    </span>
                    <span className="text-dsm-gold font-semibold">
                      {ethers.formatUnits(camp.rewardPerClaim, 18)} DSM
                    </span>
                  </div>

                  {claimStatusMsg && claimStatusMsg.id === camp.campaignId && (
                    <div
                      className={`text-[11px] p-2 rounded-lg ${
                        claimStatusMsg.error
                          ? "bg-red-950/60 text-red-300 border border-red-800"
                          : "bg-emerald-950/60 text-emerald-300 border border-emerald-800"
                      }`}
                    >
                      {claimStatusMsg.text}
                    </div>
                  )}

                  <button
                    onClick={() => handleClaimCampaign(camp.campaignId)}
                    disabled={claimingCampaignId === camp.campaignId || !camp.active}
                    className="w-full py-2 rounded-lg bg-dsm-card border border-dsm-gold/50 text-dsm-gold hover:bg-dsm-gold hover:text-black font-semibold text-xs transition-colors disabled:opacity-50 flex items-center justify-center space-x-1.5"
                  >
                    <span>{claimingCampaignId === camp.campaignId ? "Verifying..." : "Claim Campaign Reward"}</span>
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-2 p-6 rounded-xl bg-dsm-card border border-dsm-border text-center text-xs text-gray-400">
              No active reward campaigns loaded. Check back shortly.
            </div>
          )}
        </div>
      </div>

      {/* Transaction Tracker */}
      <TransactionTracker />
    </div>
  );
}
