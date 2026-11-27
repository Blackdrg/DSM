import { prisma } from "../../lib/prisma";

export type NotificationType = "ProposalPassed" | "ProposalDefeated" | "ClaimConfirmed" | "NewProposal" | "RewardAdded";

/**
 * Creates a notification record for a specific user wallet address.
 * Called internally by API routes when notable events occur.
 */
export async function createNotification(
  userAddress: string,
  type: NotificationType,
  title: string,
  message: string
): Promise<void> {
  try {
    // Ensure user exists first
    await prisma.user.upsert({
      where: { address: userAddress },
      update: {},
      create: { address: userAddress },
    });

    await prisma.notification.create({
      data: {
        userAddress,
        type,
        title,
        message,
        read: false,
      },
    });
  } catch (err) {
    // Non-fatal: log and continue — notifications should not block main flow
    console.warn("[NotificationService] Failed to create notification:", err);
  }
}

/**
 * Broadcast a notification to all users who voted on a given proposal.
 */
export async function broadcastProposalResult(
  proposalId: string,
  proposalTitle: string,
  passed: boolean
): Promise<void> {
  try {
    const votes = await prisma.vote.findMany({
      where: { proposalId },
      select: { voterAddress: true },
    });

    const type: NotificationType = passed ? "ProposalPassed" : "ProposalDefeated";
    const title = passed ? `✅ Proposal Passed` : `❌ Proposal Defeated`;
    const message = `"${proposalTitle}" has ${passed ? "passed" : "been defeated"} in the DSM Governance vote.`;

    // Create notifications in batch
    await Promise.allSettled(
      votes.map((v) => createNotification(v.voterAddress, type, title, message))
    );
  } catch (err) {
    console.warn("[NotificationService] broadcastProposalResult failed:", err);
  }
}

/**
 * Notify a user their reward claim was confirmed on-chain.
 */
export async function notifyClaimConfirmed(
  recipientAddress: string,
  amount: string,
  campaignTitle: string
): Promise<void> {
  await createNotification(
    recipientAddress,
    "ClaimConfirmed",
    "🎁 Reward Claim Confirmed",
    `Your claim of ${amount} DSM from campaign "${campaignTitle}" has been confirmed.`
  );
}
