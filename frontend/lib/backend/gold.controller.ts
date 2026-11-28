// frontend/lib/backend/gold.controller.ts
import { Request, Response } from "express";
import { GoldService } from "../../backend/services/gold.service";
import { ethers } from "ethers";
import { prisma } from "./prisma"; // existing Prisma client
import { KycService } from "../../backend/services/kyc.adapter";

/** POST /api/gold/issue */
export async function issueGold(req: Request, res: Response) {
  try {
    const { to, grams, reserveId, tokenAmount } = req.body;
    if (!to || !grams || !reserveId || !tokenAmount) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // ---- KYC check -----------------------------------------------------
    const kyc = new KycService();
    const sessionId = await kyc.startVerification(to);
    const status = await kyc.getStatus(sessionId);
    if (status !== "Verified") {
      return res.status(403).json({ error: "KYC not verified" });
    }
    // -------------------------------------------------------------------

    const token = new ethers.Contract(
      process.env.DSM_G_TOKEN_ADDRESS!,
      ["function mint(address,uint256)"],
      GoldService.getSigner()
    );
    const issuer = new ethers.Contract(
      process.env.DSM_G_ISSUER_ADDRESS!,
      [
        "function issue(address,uint256,uint256,uint256)",
        "function totalMintedGrams() view returns (uint256)"
      ],
      GoldService.getSigner()
    );
    const reserve = new ethers.Contract(
      process.env.DSM_G_RESERVE_ADDRESS!,
      ["function totalVerifiedReserveGrams() view returns (uint256)"],
      GoldService.getSigner()
    );

    const result = await GoldService.issue(
      to,
      Number(grams),
      Number(reserveId),
      ethers.parseUnits(tokenAmount, 18),
      issuer,
      token,
      reserve
    );

    if (!result.success) {
      return res.status(400).json({ error: result.error });
    }

    await prisma.dSMGIssuance.create({
      data: {
        userId: to,
        amountGrams: Number(grams),
        tokenAmount,
        issuerTxHash: "",
        approvedBy: req.user?.address || "system",
      },
    });

    res.json({ success: true });
  } catch (e: any) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
}

/** POST /api/gold/redeem */
export async function redeemGold(req: Request, res: Response) {
  try {
    const { tokenAmount, requestedGrams } = req.body;
    const user = req.user?.address;
    if (!user) return res.status(401).json({ error: "Unauthenticated" });

    // ---- KYC check -----------------------------------------------------
    const kyc = new KycService();
    const sessionId = await kyc.startVerification(user);
    const status = await kyc.getStatus(sessionId);
    if (status !== "Verified") {
      return res.status(403).json({ error: "KYC not verified" });
    }
    // -------------------------------------------------------------------

    const token = new ethers.Contract(
      process.env.DSM_G_TOKEN_ADDRESS!,
      ["function burn(address,uint256)"],
      GoldService.getSigner()
    );
    const issuer = new ethers.Contract(
      process.env.DSM_G_ISSUER_ADDRESS!,
      [],
      GoldService.getSigner()
    );

    const result = await GoldService.redeem(
      user,
      ethers.parseUnits(tokenAmount, 18),
      Number(requestedGrams),
      token,
      issuer
    );

    if (!result.success) {
      return res.status(400).json({ error: result.error });
    }

    await prisma.dSMGRedemption.create({
      data: {
        userId: user,
        tokenAmount,
        requestedGrams: Number(requestedGrams),
        status: "Pending",
      },
    });

    res.json({ success: true });
  } catch (e: any) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
}

/** GET /api/gold/reserve */
export async function getReserveStats(req: Request, res: Response) {
  try {
    const reserve = new ethers.Contract(
      process.env.DSM_G_RESERVE_ADDRESS!,
      ["function totalVerifiedReserveGrams() view returns (uint256)"],
      GoldService.getSigner()
    );
    const issuer = new ethers.Contract(
      process.env.DSM_G_ISSUER_ADDRESS!,
      ["function totalMintedGrams() view returns (uint256)"],
      GoldService.getSigner()
    );
    const stats = await GoldService.getReserveStats(reserve, issuer);
    res.json(stats);
  } catch (e: any) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
}
