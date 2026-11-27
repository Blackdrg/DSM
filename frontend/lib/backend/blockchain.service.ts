import { ethers } from "ethers";
import { TARGET_CHAIN_ID } from "../../config/network";

const RPC_ENDPOINTS = [
  process.env.BSC_TESTNET_RPC_URL,
  process.env.BSC_TESTNET_RPC_FALLBACK_URL,
  "https://data-seed-prebsc-1-s1.binance.org:8545",
  "https://data-seed-prebsc-2-s1.binance.org:8545",
  "https://bsc-testnet-rpc.publicnode.com",
].filter((url): url is string => Boolean(url));

export const FINALITY_CONFIRMATIONS = Number(process.env.BSC_FINALITY_CONFIRMATIONS || 3);

export class BlockchainService {
  /**
   * Execute an RPC operation with automatic failover across configured providers
   * and runtime chain ID verification.
   */
  static async withFailover<T>(fn: (provider: ethers.JsonRpcProvider) => Promise<T>): Promise<T> {
    let lastError: unknown;

    for (const rpcUrl of RPC_ENDPOINTS) {
      try {
        const provider = new ethers.JsonRpcProvider(rpcUrl, TARGET_CHAIN_ID, {
          staticNetwork: ethers.Network.from(TARGET_CHAIN_ID),
        });
        const network = await provider.getNetwork();
        if (Number(network.chainId) !== TARGET_CHAIN_ID) {
          throw new Error(`Unexpected chainId ${network.chainId}, expected ${TARGET_CHAIN_ID}`);
        }
        return await fn(provider);
      } catch (err) {
        lastError = err;
      }
    }

    throw lastError instanceof Error ? lastError : new Error("All BSC RPC endpoints failed");
  }

  /**
   * Get balance of DSM token for any wallet directly from RPC provider.
   */
  static async getTokenBalance(tokenAddress: string, walletAddress: string): Promise<string> {
    try {
      return await this.withFailover(async (provider) => {
        const minAbi = ["function balanceOf(address) view returns (uint256)"];
        const contract = new ethers.Contract(tokenAddress, minAbi, provider);
        const balance = await contract.balanceOf(walletAddress);
        return ethers.formatUnits(balance, 18);
      });
    } catch {
      return "0.0";
    }
  }

  /**
   * Verify an on-chain transaction status, recipient/contract interaction, and confirmation depth.
   */
  static async verifyTransaction(
    txHash: string,
    expectedToAddress?: string
  ): Promise<{
    confirmed: boolean;
    finalized: boolean;
    status: "Success" | "Reverted" | "Pending";
    blockNumber?: number;
    confirmations?: number;
    from?: string;
    to?: string | null;
  }> {
    try {
      return await this.withFailover(async (provider) => {
        const tx = await provider.getTransaction(txHash);
        if (!tx) {
          return { confirmed: false, finalized: false, status: "Pending" };
        }

        if (expectedToAddress && tx.to?.toLowerCase() !== expectedToAddress.toLowerCase()) {
          return { confirmed: false, finalized: false, status: "Reverted" };
        }

        const receipt = await provider.getTransactionReceipt(txHash);
        if (!receipt) {
          return { confirmed: false, finalized: false, status: "Pending" };
        }

        const currentBlock = await provider.getBlockNumber();
        const confirmations = Math.max(0, currentBlock - receipt.blockNumber + 1);
        const status = receipt.status === 1 ? "Success" : "Reverted";

        return {
          confirmed: true,
          finalized: status === "Success" && confirmations >= FINALITY_CONFIRMATIONS,
          status,
          blockNumber: receipt.blockNumber,
          confirmations,
          from: receipt.from.toLowerCase(),
          to: receipt.to ? receipt.to.toLowerCase() : null,
        };
      });
    } catch {
      return { confirmed: false, finalized: false, status: "Pending" };
    }
  }
}
