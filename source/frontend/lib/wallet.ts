import { ethers } from "ethers";
import { NETWORKS, TARGET_CHAIN_ID } from "../config/network";

declare global {
  interface Window {
    ethereum?: any;
  }
}

export async function getInjectedProvider(): Promise<ethers.BrowserProvider | null> {
  if (typeof window !== "undefined" && window.ethereum) {
    return new ethers.BrowserProvider(window.ethereum);
  }
  return null;
}

export async function switchNetwork(chainId: number = TARGET_CHAIN_ID): Promise<boolean> {
  if (typeof window === "undefined" || !window.ethereum) return false;

  const targetConfig = NETWORKS[chainId];
  if (!targetConfig) return false;

  try {
    await window.ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: targetConfig.hexChainId }],
    });
    return true;
  } catch (switchError: any) {
    // 4902 error code means the network is not added to the wallet
    if (switchError.code === 4902) {
      try {
        await window.ethereum.request({
          method: "wallet_addEthereumChain",
          params: [
            {
              chainId: targetConfig.hexChainId,
              chainName: targetConfig.name,
              rpcUrls: [targetConfig.rpcUrl],
              nativeCurrency: targetConfig.nativeCurrency,
              blockExplorerUrls: [targetConfig.explorerUrl],
            },
          ],
        });
        return true;
      } catch (addError) {
        console.error("Failed to add network to wallet", addError);
        return false;
      }
    }
    console.error("Failed to switch network", switchError);
    return false;
  }
}
