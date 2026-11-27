"use client";

import React, { useState, useEffect } from "react";
import { ethers } from "ethers";
import { Coins, RefreshCw, ExternalLink, ShieldAlert } from "lucide-react";
import { DSM_ABI } from "../lib/contract";
import { formatTokenAmount, formatAddress } from "../lib/format";
import { DSM_CONTRACT_ADDRESS, TARGET_CHAIN_ID, TARGET_NETWORK } from "../config/network";

export default function TokenBalance() {
  const [account, setAccount] = useState<string | null>(null);
  const [balance, setBalance] = useState<string>("0");
  const [totalSupply, setTotalSupply] = useState<string>("1,000,000,000");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isTestnet, setIsTestnet] = useState<boolean>(true);

  const fetchTokenData = async () => {
    setIsLoading(true);
    try {
      if (typeof window !== "undefined" && window.ethereum) {
        const provider = new ethers.BrowserProvider(window.ethereum);
        const accounts = await provider.listAccounts();

        if (accounts.length > 0) {
          const userAddress = accounts[0].address;
          setAccount(userAddress);

          const network = await provider.getNetwork();
          const chainId = Number(network.chainId);
          setIsTestnet(chainId === TARGET_CHAIN_ID);

          if (chainId === TARGET_CHAIN_ID && DSM_CONTRACT_ADDRESS) {
            const contract = new ethers.Contract(DSM_CONTRACT_ADDRESS, DSM_ABI, provider);
            
            // Read total supply
            const supply = await contract.totalSupply();
            setTotalSupply(formatTokenAmount(supply, 18));

            // Read user balance
            const userBal = await contract.balanceOf(userAddress);
            setBalance(formatTokenAmount(userBal, 18));
          }
        }
      }
    } catch (err) {
      console.warn("Could not read contract data from provider:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTokenData();

    if (typeof window !== "undefined" && window.ethereum) {
      const handleUpdate = () => fetchTokenData();
      window.ethereum.on("accountsChanged", handleUpdate);
      window.ethereum.on("chainChanged", handleUpdate);
      return () => {
        window.ethereum?.removeListener("accountsChanged", handleUpdate);
        window.ethereum?.removeListener("chainChanged", handleUpdate);
      };
    }
  }, []);

  return (
    <div className="bg-dsm-card border border-dsm-border rounded-2xl p-6 sm:p-8 relative overflow-hidden gold-border-glow">
      <div className="absolute top-0 right-0 w-64 h-64 bg-dsm-gold/5 rounded-full blur-3xl pointer-events-none" />

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#1f1f1f] pb-6">
        <div>
          <div className="inline-flex items-center space-x-2 text-xs font-semibold text-dsm-gold uppercase tracking-wider mb-1">
            <Coins className="w-4 h-4" />
            <span>DSM Token Information</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-white">Live On-Chain Telemetry</h3>
        </div>

        <button
          onClick={fetchTokenData}
          disabled={isLoading}
          className="px-3.5 py-2 rounded-xl bg-[#1a1a1a] border border-[#2d2d2d] text-gray-300 hover:text-white flex items-center space-x-2 text-xs transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin text-dsm-gold" : ""}`} />
          <span>{isLoading ? "Reading Chain..." : "Refresh"}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
        {/* Token Balance */}
        <div className="p-5 rounded-xl bg-[#0e0e0e] border border-[#1e1e1e]">
          <span className="text-xs text-gray-400 block mb-1">Your DSM Balance</span>
          <div className="text-2xl sm:text-3xl font-extrabold text-white flex items-baseline space-x-1.5">
            <span className="gold-gradient-text">{account ? balance : "--"}</span>
            <span className="text-xs text-dsm-gold">DSM</span>
          </div>
          <span className="text-[11px] text-gray-500 block mt-2 font-mono">
            {account ? `Wallet: ${formatAddress(account)}` : "Connect wallet to inspect balance"}
          </span>
        </div>

        {/* Total Supply */}
        <div className="p-5 rounded-xl bg-[#0e0e0e] border border-[#1e1e1e]">
          <span className="text-xs text-gray-400 block mb-1">Total Fixed Supply</span>
          <div className="text-2xl sm:text-3xl font-extrabold text-white flex items-baseline space-x-1.5">
            <span className="text-white">1,000,000,000</span>
            <span className="text-xs text-gray-400">DSM</span>
          </div>
          <span className="text-[11px] text-emerald-400 block mt-2">
            ✓ 100% Capped (No additional minting)
          </span>
        </div>

        {/* Official Contract Address */}
        <div className="p-5 rounded-xl bg-[#0e0e0e] border border-[#1e1e1e]">
          <span className="text-xs text-gray-400 block mb-1">Contract Address (BSC Testnet)</span>
          <div className="text-sm font-mono text-gray-200 truncate mt-1">
            {DSM_CONTRACT_ADDRESS}
          </div>
          <a
            href={`${TARGET_NETWORK.explorerUrl}/token/${DSM_CONTRACT_ADDRESS}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center space-x-1 text-xs text-dsm-gold hover:underline mt-2"
          >
            <span>View on BscScan</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  );
}
