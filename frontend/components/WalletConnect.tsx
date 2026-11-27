"use client";

import React, { useState, useEffect } from "react";
import { ethers } from "ethers";
import { Wallet, Check, ChevronDown, LogOut, Copy, ShieldCheck, Key } from "lucide-react";
import { formatAddress } from "../lib/format";
import { switchNetwork } from "../lib/wallet";
import { TARGET_CHAIN_ID, NETWORKS } from "../config/network";

export default function WalletConnect() {
  const [account, setAccount] = useState<string | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Check saved session
    if (typeof window !== "undefined") {
      const savedToken = localStorage.getItem("dsm_session_token");
      if (savedToken) setSessionToken(savedToken);
    }

    if (typeof window !== "undefined" && window.ethereum) {
      // Check existing connection
      window.ethereum
        .request({ method: "eth_accounts" })
        .then((accounts: string[]) => {
          if (accounts.length > 0) {
            setAccount(accounts[0]);
          }
        })
        .catch(console.error);

      // Check chainId
      window.ethereum
        .request({ method: "eth_chainId" })
        .then((chain: string) => {
          setChainId(parseInt(chain, 16));
        })
        .catch(console.error);

      // Listen for account changes
      const handleAccountsChanged = (accounts: string[]) => {
        if (accounts.length > 0) {
          setAccount((prev) => {
            if (prev && prev.toLowerCase() !== accounts[0].toLowerCase()) {
              setSessionToken(null);
              localStorage.removeItem("dsm_session_token");
              fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
            }
            return accounts[0];
          });
        } else {
          setAccount(null);
          setSessionToken(null);
          localStorage.removeItem("dsm_session_token");
          fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
        }
      };

      // Listen for chain changes
      const handleChainChanged = (chain: string) => {
        setChainId(parseInt(chain, 16));
      };

      window.ethereum.on("accountsChanged", handleAccountsChanged);
      window.ethereum.on("chainChanged", handleChainChanged);

      return () => {
        window.ethereum?.removeListener("accountsChanged", handleAccountsChanged);
        window.ethereum?.removeListener("chainChanged", handleChainChanged);
      };
    }
  }, []);

  const connectWallet = async () => {
    if (typeof window === "undefined" || !window.ethereum) {
      alert("No Ethereum-compatible wallet detected. Please install MetaMask, Trust Wallet, or Binance Web3 Wallet.");
      return;
    }

    try {
      setIsConnecting(true);
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });
      if (accounts && accounts.length > 0) {
        setAccount(accounts[0]);
        const chain = await window.ethereum.request({ method: "eth_chainId" });
        const numChain = parseInt(chain, 16);
        setChainId(numChain);

        if (numChain !== TARGET_CHAIN_ID) {
          await switchNetwork(TARGET_CHAIN_ID);
        }
      }
    } catch (err: any) {
      console.error("Wallet connection error:", err);
    } finally {
      setIsConnecting(false);
    }
  };

  /**
   * Cryptographic Sign-In with Ethereum (SIWE) Flow
   */
  const signInWithEthereum = async () => {
    if (!account || typeof window === "undefined" || !window.ethereum) return;

    try {
      setIsAuthenticating(true);

      // 1. Request nonce from backend API
      const nonceRes = await fetch("/api/auth/nonce", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address: account }),
      });
      const nonceData = await nonceRes.json();
      if (!nonceData.success) throw new Error(nonceData.error || "Failed to fetch nonce");

      // 2. Prompt wallet to sign authentication message
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const signature = await signer.signMessage(nonceData.message);

      // 3. Verify signature with backend API
      const verifyRes = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address: account, signature }),
      });
      const verifyData = await verifyRes.json();

      if (verifyData.success && verifyData.sessionToken) {
        setSessionToken(verifyData.sessionToken);
        localStorage.setItem("dsm_session_token", verifyData.sessionToken);
      } else {
        throw new Error(verifyData.error || "Verification rejected");
      }
    } catch (err: any) {
      console.error("SIWE error:", err);
      alert(`Authentication failed: ${err.message}`);
    } finally {
      setIsAuthenticating(false);
    }
  };

  const copyAddress = () => {
    if (account) {
      navigator.clipboard.writeText(account);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const disconnect = async () => {
    setAccount(null);
    setSessionToken(null);
    if (typeof window !== "undefined") {
      localStorage.removeItem("dsm_session_token");
    }
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    setDropdownOpen(false);
  };

  if (!account) {
    return (
      <button
        onClick={connectWallet}
        disabled={isConnecting}
        className="px-5 py-2.5 rounded-xl font-semibold text-xs sm:text-sm bg-gradient-to-r from-dsm-gold to-dsm-goldLight text-black flex items-center space-x-2 hover:shadow-goldGlow transition-all duration-300 disabled:opacity-50"
      >
        <Wallet className="w-4 h-4 text-black" />
        <span>{isConnecting ? "Connecting..." : "Connect Wallet"}</span>
      </button>
    );
  }

  const isTargetChain = chainId === TARGET_CHAIN_ID;

  return (
    <div className="relative">
      <button
        onClick={() => setDropdownOpen(!dropdownOpen)}
        className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium border flex items-center space-x-2.5 transition-all ${
          isTargetChain
            ? "bg-dsm-card border-dsm-gold/40 text-white hover:border-dsm-gold"
            : "bg-amber-950/40 border-amber-500/50 text-amber-300"
        }`}
      >
        <div
          className={`w-2 h-2 rounded-full ${
            isTargetChain ? "bg-emerald-400 animate-pulse" : "bg-amber-400"
          }`}
        />
        <span className="font-mono">{formatAddress(account)}</span>
        {sessionToken && (
          <span title="SIWE Authenticated">
            <ShieldCheck className="w-3.5 h-3.5 text-dsm-gold" />
          </span>
        )}
        <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
      </button>

      {dropdownOpen && (
        <div className="absolute right-0 mt-2 w-60 bg-dsm-card border border-dsm-border rounded-xl shadow-2xl p-2 z-50 text-xs text-gray-300">
          <div className="px-3 py-2 border-b border-[#222]">
            <span className="text-[10px] uppercase tracking-wider text-gray-500 block">
              Active Network
            </span>
            <span className="font-semibold text-white">
              {chainId ? NETWORKS[chainId]?.name || `Chain ID ${chainId}` : "Unknown"}
            </span>
          </div>

          {/* SIWE Authenticate Button */}
          {!sessionToken ? (
            <button
              onClick={signInWithEthereum}
              disabled={isAuthenticating}
              className="w-full text-left px-3 py-2 my-1 rounded-lg bg-dsm-gold/15 text-dsm-gold hover:bg-dsm-gold/25 font-semibold flex items-center space-x-2"
            >
              <Key className="w-3.5 h-3.5" />
              <span>{isAuthenticating ? "Signing Nonce..." : "Sign In with Wallet (SIWE)"}</span>
            </button>
          ) : (
            <div className="px-3 py-1.5 my-1 rounded-lg bg-emerald-950/40 text-emerald-400 text-[11px] flex items-center space-x-1.5 border border-emerald-900/50">
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span>SIWE Authenticated Session</span>
            </div>
          )}

          <button
            onClick={copyAddress}
            className="w-full text-left px-3 py-2 rounded-lg hover:bg-[#1a1a1a] flex items-center justify-between text-gray-300 hover:text-white"
          >
            <span>{copied ? "Copied Address!" : "Copy Full Address"}</span>
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>

          {!isTargetChain && (
            <button
              onClick={() => switchNetwork(TARGET_CHAIN_ID)}
              className="w-full text-left px-3 py-2 rounded-lg bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 font-medium"
            >
              Switch to BSC Testnet
            </button>
          )}

          <button
            onClick={disconnect}
            className="w-full text-left px-3 py-2 rounded-lg hover:bg-red-500/10 text-red-400 flex items-center space-x-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Disconnect</span>
          </button>
        </div>
      )}
    </div>
  );
}
