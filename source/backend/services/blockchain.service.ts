import { ethers } from "ethers";

export class BlockchainService {
  private static rpcUrl = process.env.BSC_TESTNET_RPC_URL || "https://data-seed-prebsc-1-s1.binance.org:8545";
  private static provider = new ethers.JsonRpcProvider(BlockchainService.rpcUrl);

  /**
   * Get balance of DSM token for any wallet directly from RPC provider.
   */
  static async getTokenBalance(tokenAddress: string, walletAddress: string): Promise<string> {
    try {
      const minAbi = ["function balanceOf(address) view returns (uint256)"];
      const contract = new ethers.Contract(tokenAddress, minAbi, this.provider);
      const balance = await contract.balanceOf(walletAddress);
      return ethers.formatUnits(balance, 18);
    } catch (err: any) {
      console.warn("RPC query error:", err.message);
      return "0.0";
    }
  }

  /**
   * Verify an on-chain transaction status and block confirmation count.
   */
  static async verifyTransaction(txHash: string): Promise<{
    confirmed: boolean;
    status: "Success" | "Reverted" | "Pending";
    blockNumber?: number;
    confirmations?: number;
  }> {
    try {
      const tx = await this.provider.getTransaction(txHash);
      if (!tx) {
        return { confirmed: false, status: "Pending" };
      }

      const receipt = await this.provider.getTransactionReceipt(txHash);
      if (!receipt) {
        return { confirmed: false, status: "Pending" };
      }

      const currentBlock = await this.provider.getBlockNumber();
      const confirmations = currentBlock - receipt.blockNumber;

      return {
        confirmed: true,
        status: receipt.status === 1 ? "Success" : "Reverted",
        blockNumber: receipt.blockNumber,
        confirmations,
      };
    } catch {
      return { confirmed: false, status: "Pending" };
    }
  }
}
