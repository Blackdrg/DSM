import { ethers } from "ethers";

export interface GoldOperationResult {
  success: boolean;
  txHash?: string;
  error?: string;
}

export interface ReserveStats {
  totalVerifiedReserveGrams: string;
  totalMintedGrams: string;
  availableGrams: string;
}

/**
 * GoldService – development/testnet helper for DSM Gold operations & signing.
 *
 * In production, signing MUST be delegated to an HSM / KMS / Multisig.
 * Local private-key signing is restricted to development and testnet environments.
 */
export class GoldService {
  /**
   * Returns an ethers.Wallet signer connected to the configured RPC provider.
   * Guards against accidental mainnet or production misuse.
   */
  static getSigner(): ethers.Wallet {
    const chainId = Number(process.env.NEXT_PUBLIC_CHAIN_ID || process.env.CHAIN_ID || "97");
    if (chainId === 56 && process.env.ALLOW_MAINNET_DEV_SIGNER !== "true") {
      throw new Error("Dev signer is disabled on BNB Mainnet (chainId 56). Use multisig/HSM.");
    }

    const pk = process.env.PRIVATE_KEY;
    if (!pk) {
      throw new Error(
        "PRIVATE_KEY not set – GoldService.getSigner() is dev/testnet-only. " +
          "Add a test private key to .env (e.g. PRIVATE_KEY=0xabc...)."
      );
    }
    const rpcUrl =
      process.env.BSC_TESTNET_RPC_URL ??
      process.env.INFURA_URL ??
      "http://127.0.0.1:8545";
    const provider = new ethers.JsonRpcProvider(rpcUrl);
    return new ethers.Wallet(pk, provider);
  }

  /** Sign an arbitrary message using the dev/testnet signer. */
  static async signMessage(message: string): Promise<string> {
    const signer = this.getSigner();
    return await signer.signMessage(message);
  }

  /**
   * Issue DSMG tokens against a verified gold reserve.
   * Enforces reserve sufficiency before submitting the on-chain transaction.
   */
  static async issue(
    to: string,
    grams: number,
    reserveId: number,
    tokenAmountWei: bigint,
    issuerContract: ethers.Contract,
    _tokenContract: ethers.Contract,
    reserveContract: ethers.Contract
  ): Promise<GoldOperationResult> {
    try {
      if (!ethers.isAddress(to)) {
        return { success: false, error: "Invalid recipient wallet address." };
      }
      if (!Number.isFinite(grams) || grams <= 0) {
        return { success: false, error: "Grams must be a positive number." };
      }
      if (tokenAmountWei <= BigInt(0)) {
        return { success: false, error: "Token amount must be greater than zero." };
      }

      const [verifiedGrams, mintedGrams] = await Promise.all([
        reserveContract.totalVerifiedReserveGrams().catch(() => BigInt(0)),
        issuerContract.totalMintedGrams().catch(() => BigInt(0)),
      ]);

      const requestedGramsBig = BigInt(Math.round(grams));
      if (BigInt(mintedGrams) + requestedGramsBig > BigInt(verifiedGrams)) {
        return {
          success: false,
          error: "Issuance exceeds verified on-chain gold reserve ceiling.",
        };
      }

      const tx = await issuerContract.issue(to, requestedGramsBig, BigInt(reserveId), tokenAmountWei);
      const receipt = await tx.wait();
      return { success: true, txHash: receipt?.hash || tx.hash };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "On-chain issuance failed";
      return { success: false, error: message };
    }
  }

  /**
   * Redeem DSMG tokens for physical gold or settlement.
   */
  static async redeem(
    userAddress: string,
    tokenAmountWei: bigint,
    requestedGrams: number,
    tokenContract: ethers.Contract,
    _issuerContract: ethers.Contract
  ): Promise<GoldOperationResult> {
    try {
      if (!ethers.isAddress(userAddress)) {
        return { success: false, error: "Invalid user wallet address." };
      }
      if (!Number.isFinite(requestedGrams) || requestedGrams <= 0) {
        return { success: false, error: "Requested grams must be positive." };
      }
      if (tokenAmountWei <= BigInt(0)) {
        return { success: false, error: "Token amount must be greater than zero." };
      }

      const tx = await tokenContract.burn(userAddress, tokenAmountWei);
      const receipt = await tx.wait();
      return { success: true, txHash: receipt?.hash || tx.hash };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "On-chain redemption failed";
      return { success: false, error: message };
    }
  }

  /**
   * Fetch on-chain reserve and minted supply stats.
   */
  static async getReserveStats(
    reserveContract: ethers.Contract,
    issuerContract: ethers.Contract
  ): Promise<ReserveStats> {
    const [verified, minted] = await Promise.all([
      reserveContract.totalVerifiedReserveGrams(),
      issuerContract.totalMintedGrams(),
    ]);
    const verifiedBig = BigInt(verified);
    const mintedBig = BigInt(minted);
    const availableBig = verifiedBig > mintedBig ? verifiedBig - mintedBig : BigInt(0);

    return {
      totalVerifiedReserveGrams: verifiedBig.toString(),
      totalMintedGrams: mintedBig.toString(),
      availableGrams: availableBig.toString(),
    };
  }
}
