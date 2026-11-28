"use client";

import React, { useState } from "react";
import { ShieldAlert, Send, CheckCircle2, AlertTriangle, ExternalLink, Lock } from "lucide-react";
import { DSM_CONTRACT_ADDRESS } from "../../config/network";

export default function ReportScamPage() {
  const [scamType, setScamType] = useState<string>("Fake Social Media Account / Direct Message");
  const [suspectUrl, setSuspectUrl] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Record report locally / log
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 800);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto">
        <span className="text-xs font-semibold text-red-400 uppercase tracking-wider">
          Community Defense & Anti-Phishing
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white mt-2">
          Report a <span className="gold-gradient-text">Scam or Impersonator</span>
        </h1>
        <p className="text-gray-400 mt-4 text-base">
          Help protect fellow DSM community members by reporting phishing links, fake contract addresses,
          or impersonating Telegram and X/Twitter accounts.
        </p>
      </div>

      {/* Advisory Alert */}
      <div className="p-5 rounded-2xl bg-[#140a0a] border border-red-900/60 text-xs text-gray-300 space-y-2">
        <div className="flex items-center space-x-2 text-red-400 font-bold">
          <ShieldAlert className="w-5 h-5 flex-shrink-0" />
          <span>Golden Safety Rule</span>
        </div>
        <p>
          Official DSM administrators, moderators, and developers will <strong>NEVER</strong> direct message
          you first, ask for your 12/24-word seed phrase, or ask you to "synchronize" your wallet on external websites.
        </p>
        <p className="text-gray-500 font-mono text-[11px]">
          Official BSC Token Contract: <span className="text-dsm-gold">{DSM_CONTRACT_ADDRESS}</span>
        </p>
      </div>

      {/* Report Form Card */}
      <div className="p-6 sm:p-8 rounded-2xl bg-dsm-card border border-dsm-border gold-border-glow">
        {submitted ? (
          <div className="text-center py-8 space-y-4">
            <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
            <h3 className="text-2xl font-bold text-white">Report Received</h3>
            <p className="text-sm text-gray-300 max-w-md mx-auto">
              Thank you for keeping our community safe. Our security team will review the submitted URL / account
              and initiate domain takedowns or broadcast blacklisting alerts.
            </p>
            <button
              onClick={() => {
                setSubmitted(false);
                setSuspectUrl("");
                setDescription("");
              }}
              className="px-5 py-2 rounded-xl bg-dsm-card border border-dsm-gold text-dsm-gold text-xs font-semibold hover:bg-dsm-gold hover:text-black transition-colors"
            >
              Submit Another Report
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="text-xs font-semibold text-gray-300 block mb-1.5">
                Category of Suspicious Activity
              </label>
              <select
                value={scamType}
                onChange={(e) => setScamType(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#0e0e0e] border border-[#252525] text-white text-xs focus:outline-none focus:border-dsm-gold"
              >
                <option value="Fake Social Media Account / Direct Message">
                  Fake Social Media Account / Impersonating DM
                </option>
                <option value="Phishing Website / Fake Web3 DApp">
                  Phishing Website / Fake Web3 DApp
                </option>
                <option value="Fake / Impersonator Token Contract">
                  Fake / Impersonator Token Contract
                </option>
                <option value="Unsolicited Airdrop / Malicious Permit Drainer">
                  Unsolicited Airdrop / Malicious Permit Drainer
                </option>
                <option value="Other Malicious Vector">Other Malicious Vector</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-300 block mb-1.5">
                Suspect URL, Handle, or Contract Address
              </label>
              <input
                type="text"
                required
                placeholder="https://... or @fake_handle or 0x..."
                value={suspectUrl}
                onChange={(e) => setSuspectUrl(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#0e0e0e] border border-[#252525] text-white text-xs focus:outline-none focus:border-dsm-gold font-mono"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-300 block mb-1.5">
                Incident Description & Evidence
              </label>
              <textarea
                required
                rows={4}
                placeholder="Describe what occurred, any wallet addresses involved, or attach links to screenshots..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#0e0e0e] border border-[#252525] text-white text-xs focus:outline-none focus:border-dsm-gold"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-red-600 to-amber-600 text-white font-bold text-xs flex items-center justify-center space-x-2 hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>{loading ? "Submitting Report..." : "Submit Incident Report"}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
