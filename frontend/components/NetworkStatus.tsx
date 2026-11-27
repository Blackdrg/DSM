"use client";

import React from "react";
import { AlertTriangle, CheckCircle2, RefreshCw } from "lucide-react";
import { NETWORKS, TARGET_CHAIN_ID } from "../config/network";
import { switchNetwork } from "../lib/wallet";

interface NetworkStatusProps {
  currentChainId: number | null;
  onNetworkSwitched?: () => void;
}

export default function NetworkStatus({ currentChainId, onNetworkSwitched }: NetworkStatusProps) {
  if (!currentChainId) return null;

  const isCorrectNetwork = currentChainId === TARGET_CHAIN_ID;
  const targetConfig = NETWORKS[TARGET_CHAIN_ID];
  const currentNetworkName = NETWORKS[currentChainId]?.name || `Chain ID ${currentChainId}`;

  if (isCorrectNetwork) {
    return (
      <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-medium bg-emerald-950/60 text-emerald-400 border border-emerald-800/50">
        <CheckCircle2 className="w-3.5 h-3.5" />
        <span>Connected to {targetConfig.name}</span>
      </div>
    );
  }

  return (
    <div className="bg-amber-950/40 border border-amber-600/50 text-amber-200 px-4 py-3 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg">
      <div className="flex items-center space-x-3">
        <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0" />
        <div className="text-xs sm:text-sm">
          <span className="font-bold">Wrong Network Detected:</span> You are currently on{" "}
          <span className="font-mono text-white">{currentNetworkName}</span>. Please switch to{" "}
          <span className="text-dsm-gold font-semibold">{targetConfig.name}</span> to view accurate DSM contract data.
        </div>
      </div>
      <button
        onClick={async () => {
          const success = await switchNetwork(TARGET_CHAIN_ID);
          if (success && onNetworkSwitched) onNetworkSwitched();
        }}
        className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-dsm-gold to-dsm-goldLight text-black font-semibold text-xs flex items-center space-x-1.5 hover:shadow-goldGlow transition-all"
      >
        <RefreshCw className="w-3.5 h-3.5" />
        <span>Switch to BSC Testnet</span>
      </button>
    </div>
  );
}
