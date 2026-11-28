import { ethers } from "ethers";

/**
 * GoldService – development‑only helper for signing transactions.
 *
 * In production this functionality should be provided by a secure signing
 * service (HSM, Vault, etc.).  For local development we read a private key from
 * the environment and connect it to a JSON‑RPC provider.
 */
export class GoldService {
  /**
   * Returns an ethers.Wallet signer connected to the configured provider.
   * Requires `process.env.PRIVATE_KEY` to be set.  Throws if the variable is
   * missing – this guards against accidental use in production.
   */
  static getSigner(): ethers.Wallet {
    const pk = process.env.PRIVATE_KEY;
    if (!pk) {
      throw new Error(
        "PRIVATE_KEY not set – GoldService.getSigner() is dev‑only. " +
          "Add a test private key to .env (e.g. PRIVATE_KEY=0xabc...)."
      );
    }
    // Provider defaults to a local Hardhat node if not overridden.
    const rpcUrl = process.env.INFURA_URL ?? "http://127.0.0.1:8545";
    const provider = new ethers.providers.JsonRpcProvider(rpcUrl);
    return new ethers.Wallet(pk, provider);
  }

  /** Example helper – sign an arbitrary message. */
  static async signMessage(message: string): Promise<string> {
    const signer = this.getSigner();
    return await signer.signMessage(message);
  }
}
