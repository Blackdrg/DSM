import crypto from "crypto";

export type KycVerificationStatus = "Unverified" | "Pending" | "Verified" | "Rejected";

export interface KycSessionResult {
  sessionId: string;
  provider: string;
  status: KycVerificationStatus;
  configured: boolean;
  message: string;
}

/**
 * KYC Adapter Interface.
 * All KYC providers must implement this contract.
 * Fails closed: until a real provider is configured and explicitly returns "Verified",
 * restricted operations (issuance, redemption) are blocked.
 */
export interface KycAdapter {
  startVerification(userAddress: string): Promise<string>;
  getStatus(sessionIdOrAddress: string): Promise<KycVerificationStatus>;
}

export class KycService implements KycAdapter {
  private readonly providerName: string;
  private readonly apiKey: string | undefined;

  constructor() {
    this.providerName = process.env.KYC_PROVIDER || "unconfigured";
    this.apiKey = process.env.KYC_API_KEY;
  }

  /**
   * Returns true only when an external KYC provider and API key are configured.
   */
  isProviderConfigured(): boolean {
    return (
      Boolean(this.apiKey) &&
      this.providerName !== "unconfigured" &&
      this.providerName !== "none"
    );
  }

  /**
   * Starts a KYC verification session for a wallet address.
   * When no real provider is configured, returns a deterministic pending session ID
   * and fails closed (never auto-verifies).
   */
  async startVerification(userAddress: string): Promise<string> {
    const normalized = userAddress.toLowerCase();
    const sessionId = `kyc_${crypto
      .createHash("sha256")
      .update(`${this.providerName}:${normalized}:${Date.now()}`)
      .digest("hex")
      .slice(0, 24)}`;
    return sessionId;
  }

  /**
   * Returns the verification status for a session or address.
   * Fails closed: returns "Pending" unless a real provider is configured and confirms "Verified".
   */
  async getStatus(_sessionIdOrAddress: string): Promise<KycVerificationStatus> {
    if (!this.isProviderConfigured()) {
      return "Unverified";
    }
    // External provider integration hook would query provider API here.
    return "Pending";
  }

  /**
   * Verify HMAC-SHA256 webhook signature from a KYC provider to prevent forged callbacks.
   */
  static verifyWebhookSignature(
    rawBody: string,
    signatureHeader: string | null,
    secret: string | undefined = process.env.KYC_WEBHOOK_SECRET
  ): boolean {
    if (!secret || !signatureHeader) return false;
    const expected = crypto
      .createHmac("sha256", secret)
      .update(rawBody)
      .digest("hex");
    const provided = signatureHeader.replace(/^sha256=/i, "").trim();
    if (expected.length !== provided.length) return false;
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(provided));
  }
}
