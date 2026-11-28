"use client";

import React, { useState, useEffect } from "react";
import { ethers } from "ethers";
import { Vote, CheckCircle2, XCircle, Clock, PlusCircle, AlertCircle, Sparkles, Send } from "lucide-react";
import { formatAddress } from "../../lib/format";
import WalletConnect from "../../components/WalletConnect";

interface Proposal {
  id: string;
  proposalId: string;
  title: string;
  description: string;
  category: "Ecosystem" | "Treasury" | "Marketing" | "Technical";
  author: string;
  votesFor: string | number;
  votesAgainst: string | number;
  quorumNeeded: string | number;
  status: "Active" | "Passed" | "Defeated" | "Rejected";
  createdAt: string;
  deadline: string;
}

function formatDsmAmount(weiOrNum: string | number): number {
  try {
    const str = String(weiOrNum || "0");
    if (str.includes(".")) return parseFloat(str) || 0;
    const val = BigInt(str);
    // If value is >= 10^15, treat as 18-decimal wei
    if (val >= BigInt("1000000000000000")) {
      return parseFloat(ethers.formatUnits(val, 18));
    }
    return Number(val);
  } catch {
    return 0;
  }
}

export default function GovernancePage() {
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [selectedFilter, setSelectedFilter] = useState<string>("All");
  const [account, setAccount] = useState<string | null>(null);
  const [showSubmitModal, setShowSubmitModal] = useState<boolean>(false);

  // New proposal form
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newCategory, setNewCategory] = useState<"Ecosystem" | "Treasury" | "Marketing" | "Technical">("Ecosystem");
  const [submitting, setSubmitting] = useState(false);
  const [votedMap, setVotedMap] = useState<Record<string, "For" | "Against">>({});
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchProposals = async () => {
    try {
      const res = await fetch("/api/proposals");
      const data = await res.json();
      if (data && data.proposals) {
        setProposals(data.proposals);
      }
    } catch (err) {
      console.error("Failed to load proposals:", err);
    }
  };

  useEffect(() => {
    fetchProposals();

    if (typeof window !== "undefined" && window.ethereum) {
      window.ethereum
        .request({ method: "eth_accounts" })
        .then((accounts: string[]) => {
          if (accounts.length > 0) setAccount(accounts[0]);
        })
        .catch(console.error);

      const handleAccs = (accs: string[]) => setAccount(accs[0] || null);
      window.ethereum.on("accountsChanged", handleAccs);
      return () => window.ethereum?.removeListener("accountsChanged", handleAccs);
    }
  }, []);

  const getAuthHeaders = (): Record<string, string> => {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("dsm_session_token");
      if (token) headers["Authorization"] = `Bearer ${token}`;
    }
    return headers;
  };

  const handleVote = async (proposalId: string, choice: "For" | "Against") => {
    setActionError(null);
    if (!account) {
      setActionError("Please connect and sign in with your wallet first to vote.");
      return;
    }

    try {
      const res = await fetch(`/api/proposals/${encodeURIComponent(proposalId)}/vote`, {
        method: "POST",
        headers: getAuthHeaders(),
        credentials: "include",
        body: JSON.stringify({ choice }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setActionError(data.error || "Failed to record vote. Ensure you are signed in with SIWE.");
        return;
      }

      setVotedMap((prev) => ({ ...prev, [proposalId]: choice }));
      await fetchProposals();
    } catch {
      setActionError("Network error while submitting vote.");
    }
  };

  const handleSubmitProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError(null);
    if (!account) {
      setActionError("Please connect and sign in with your wallet to submit a proposal.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/proposals", {
        method: "POST",
        headers: getAuthHeaders(),
        credentials: "include",
        body: JSON.stringify({
          title: newTitle,
          description: newDesc,
          category: newCategory,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setNewTitle("");
        setNewDesc("");
        setShowSubmitModal(false);
        fetchProposals();
      } else {
        setActionError(data.error || "Failed to submit proposal. Ensure you are signed in with SIWE.");
      }
    } catch (err) {
      console.error(err);
      setActionError("Network error while submitting proposal.");
    } finally {
      setSubmitting(false);
    }
  };

  const filteredProposals = proposals.filter((p) => {
    if (selectedFilter === "All") return true;
    return p.status === selectedFilter;
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto">
        <span className="text-xs font-semibold text-dsm-gold uppercase tracking-wider">
          Community Democracy
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white mt-2">
          DSM <span className="gold-gradient-text">Governance Portal</span>
        </h1>
        <p className="text-gray-400 mt-4 text-base">
          Community-led advisory governance. Submit improvements, review ongoing proposals, and vote
          transparently with your connected wallet.
        </p>
      </div>

      {/* Advisory Notice Banner */}
      <div className="p-4 rounded-xl bg-dsm-goldMuted border border-dsm-gold/40 text-xs text-dsm-gold flex items-center justify-between gap-4">
        <div className="flex items-center space-x-2">
          <Sparkles className="w-4 h-4 flex-shrink-0" />
          <span>
            <strong>Phase 1 Governance:</strong> Off-chain advisory voting. Results guide core operational decisions, treasury locks, and campaign milestones.
          </span>
        </div>
        <button
          onClick={() => setShowSubmitModal(true)}
          className="px-3.5 py-1.5 rounded-lg bg-dsm-gold text-black font-semibold hover:bg-dsm-goldLight transition-colors flex items-center space-x-1.5 whitespace-nowrap"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span>Submit Proposal</span>
        </button>
      </div>

      {/* Error Banner */}
      {actionError && (
        <div className="p-4 rounded-xl bg-red-950/60 border border-red-700/60 text-xs text-red-200 flex items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
            <span>{actionError}</span>
          </div>
          <button onClick={() => setActionError(null)} className="text-red-300 hover:text-white">
            Dismiss
          </button>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center space-x-3 border-b border-[#222] pb-4">
        {["All", "Active", "Passed"].map((tab) => (
          <button
            key={tab}
            onClick={() => setSelectedFilter(tab)}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              selectedFilter === tab
                ? "bg-dsm-card text-dsm-gold border border-dsm-gold/50 shadow-goldGlow"
                : "text-gray-400 hover:text-white"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Proposals List */}
      <div className="space-y-6">
        {filteredProposals.map((proposal) => {
          const votesForNum = formatDsmAmount(proposal.votesFor);
          const votesAgainstNum = formatDsmAmount(proposal.votesAgainst);
          const quorumNum = formatDsmAmount(proposal.quorumNeeded);
          const totalVotes = votesForNum + votesAgainstNum;
          const forPct = totalVotes > 0 ? Math.round((votesForNum / totalVotes) * 100) : 0;
          const propKey = proposal.proposalId || proposal.id;
          const userVote = votedMap[propKey];

          return (
            <div
              key={proposal.id}
              className="p-6 sm:p-8 rounded-2xl bg-dsm-card border border-dsm-border hover:border-dsm-gold/40 transition-all gold-border-glow"
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
                <div className="flex items-center space-x-2.5">
                  <span className="text-xs font-mono font-bold text-dsm-gold bg-[#141414] px-2.5 py-1 rounded border border-dsm-gold/30">
                    {propKey}
                  </span>
                  <span className="text-xs text-gray-400 uppercase tracking-wider font-semibold">
                    {proposal.category}
                  </span>
                </div>

                <div className="flex items-center space-x-2">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      proposal.status === "Active"
                        ? "bg-dsm-goldMuted text-dsm-gold border border-dsm-gold/40 animate-pulse"
                        : proposal.status === "Passed"
                        ? "bg-emerald-950 text-emerald-400 border border-emerald-800"
                        : "bg-red-950 text-red-400 border border-red-800"
                    }`}
                  >
                    {proposal.status}
                  </span>
                </div>
              </div>

              <h3 className="text-xl font-bold text-white mb-2">{proposal.title}</h3>
              <p className="text-sm text-gray-300 leading-relaxed mb-6">{proposal.description}</p>

              {/* Progress & Voting Breakdown */}
              <div className="bg-[#0e0e0e] p-4 rounded-xl border border-[#1f1f1f] space-y-3">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-emerald-400 flex items-center space-x-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>For: {votesForNum.toLocaleString()} DSM ({forPct}%)</span>
                  </span>
                  <span className="text-red-400 flex items-center space-x-1">
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Against: {votesAgainstNum.toLocaleString()} DSM ({100 - forPct}%)</span>
                  </span>
                </div>

                {/* Progress bar */}
                <div className="h-2 w-full rounded-full bg-[#202020] overflow-hidden flex">
                  <div style={{ width: `${forPct}%` }} className="h-full bg-emerald-500 transition-all" />
                  <div style={{ width: `${100 - forPct}%` }} className="h-full bg-red-500 transition-all" />
                </div>

                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between text-[11px] text-gray-500 pt-2 border-t border-[#1a1a1a]">
                  <span>Author: {formatAddress(proposal.author)}</span>
                  <span>Quorum: {quorumNum.toLocaleString()} DSM Minimum</span>
                </div>
              </div>

              {/* Voting Action Buttons */}
              {proposal.status === "Active" && (
                <div className="mt-6 flex items-center justify-end space-x-3">
                  {userVote ? (
                    <span className="text-xs text-dsm-gold font-semibold flex items-center space-x-1">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>You voted {userVote.toUpperCase()}</span>
                    </span>
                  ) : (
                    <>
                      <button
                        onClick={() => handleVote(propKey, "For")}
                        className="px-4 py-2 rounded-xl bg-emerald-950/70 border border-emerald-700/60 text-emerald-300 font-semibold text-xs hover:bg-emerald-900 transition-colors flex items-center space-x-1.5"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Vote For</span>
                      </button>
                      <button
                        onClick={() => handleVote(propKey, "Against")}
                        className="px-4 py-2 rounded-xl bg-red-950/70 border border-red-700/60 text-red-300 font-semibold text-xs hover:bg-red-900 transition-colors flex items-center space-x-1.5"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Vote Against</span>
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Submit Proposal Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-dsm-card border border-dsm-border rounded-2xl p-6 sm:p-8 max-w-lg w-full space-y-4">
            <h3 className="text-xl font-bold text-white">Create Community Proposal</h3>
            <p className="text-xs text-gray-400">
              Submit your idea to the DSM community. Proposals remain active for 14 days for voting.
            </p>

            <form onSubmit={handleSubmitProposal} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-300 block mb-1">Proposal Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Expand Community Ambassador Rewards"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0e0e0e] border border-[#252525] text-white text-xs focus:outline-none focus:border-dsm-gold"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-300 block mb-1">Category</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0e0e0e] border border-[#252525] text-white text-xs focus:outline-none focus:border-dsm-gold"
                >
                  <option value="Ecosystem">Ecosystem</option>
                  <option value="Treasury">Treasury</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Technical">Technical</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-300 block mb-1">Description & Rationale</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Explain the motivation, budget impact, and community benefit..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0e0e0e] border border-[#252525] text-white text-xs focus:outline-none focus:border-dsm-gold"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(false)}
                  className="px-4 py-2 rounded-xl text-xs text-gray-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-dsm-gold text-black font-semibold text-xs hover:bg-dsm-goldLight transition-colors"
                >
                  {submitting ? "Publishing..." : "Submit Proposal"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
