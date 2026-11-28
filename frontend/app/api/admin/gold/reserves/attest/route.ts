import { NextResponse } from "next/server";
import { prisma } from "../../../../../../lib/prisma";
import { WalletService } from "../../../../../../lib/backend/wallet.service";
import { safeErrorResponse } from "../../../../../../lib/backend/validation";
import { LoggerService } from "../../../../../../lib/backend/logger.service";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const session = await WalletService.validateSession(request);
    if (!session.valid || !session.address) {
      return NextResponse.json({ error: "Unauthorized: Admin session required." }, { status: 401 });
    }

    const admin = await prisma.user.findUnique({ where: { address: session.address } });
    if (!admin || admin.role !== "admin") {
      return NextResponse.json({ error: "Forbidden: Admin privileges required." }, { status: 403 });
    }

    const body = await request.json();
    const {
      reserveId,
      quantityGrams,
      purityPct = 99.99,
      custodian,
      auditor,
      reportUrl,
      status = "Verified",
    } = body || {};

    if (!auditor || typeof auditor !== "string") {
      return NextResponse.json({ error: "Auditor name is required." }, { status: 400 });
    }

    let targetReserveId = reserveId ? Number(reserveId) : null;

    if (!targetReserveId) {
      const qty = Number(quantityGrams);
      const purity = Number(purityPct);
      if (!Number.isFinite(qty) || qty <= 0 || !custodian) {
        return NextResponse.json(
          { error: "Provide an existing reserveId or valid quantityGrams and custodian." },
          { status: 400 }
        );
      }
      const createdReserve = await prisma.goldReserve.create({
        data: {
          quantityGrams: qty,
          purityPct: Number.isFinite(purity) ? purity : 99.99,
          custodian: String(custodian),
          status: String(status),
        },
      });
      targetReserveId = createdReserve.id;
    } else {
      const existing = await prisma.goldReserve.findUnique({ where: { id: targetReserveId } });
      if (!existing) {
        return NextResponse.json({ error: "Target reserve record not found." }, { status: 404 });
      }
      if (quantityGrams && Number(quantityGrams) > 0) {
        await prisma.goldReserve.update({
          where: { id: targetReserveId },
          data: { quantityGrams: Number(quantityGrams), status: String(status) },
        });
      }
    }

    const attestation = await prisma.reserveAttestation.create({
      data: {
        reserveId: targetReserveId,
        auditor: auditor.trim(),
        reportUrl: reportUrl ? String(reportUrl).trim() : null,
        verifiedAt: new Date(),
      },
    });

    await Promise.all([
      prisma.adminActivity.create({
        data: {
          adminAddress: admin.address,
          action: "GoldReserveAttestation",
          detailsJson: JSON.stringify({
            reserveId: targetReserveId,
            attestationId: attestation.id,
            auditor: attestation.auditor,
          }),
        },
      }),
      prisma.complianceEvent.create({
        data: {
          eventType: "ReserveAttested",
          description: `Reserve #${targetReserveId} attested by ${attestation.auditor}`,
          userId: admin.id,
        },
      }),
    ]);

    return NextResponse.json({ success: true, reserveId: targetReserveId, attestation }, { status: 201 });
  } catch (err) {
    LoggerService.error("Failed to submit reserve attestation", err);
    return safeErrorResponse("Failed to submit reserve attestation.", 500);
  }
}
