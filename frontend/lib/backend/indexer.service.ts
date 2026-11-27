import { ethers } from "ethers";
import { prisma } from "../prisma";
import { BlockchainService, FINALITY_CONFIRMATIONS } from "./blockchain.service";
import { LoggerService } from "./logger.service";
import { createNotification } from "./notification.service";
import {
  TARGET_CHAIN_ID,
  DSM_CONTRACT_ADDRESS,
  DSM_REWARDS_ADDRESS,
  DSM_GOVERNANCE_ADDRESS,
  DSM_TIMELOCK_ADDRESS,
} from "../../config/network";
import {
  DSM_ABI,
  DSM_REWARDS_ABI,
  DSM_GOVERNANCE_ABI,
  DSM_TIMELOCK_ABI,
} from "../contract";

interface MonitoredContract {
  name: string;
  address: string;
  iface: ethers.Interface;
}

export class IndexerService {
  private static getMonitoredContracts(): MonitoredContract[] {
    const list: Array<[string, string, string[]]> = [
      ["DSMToken", DSM_CONTRACT_ADDRESS, DSM_ABI],
      ["DSMRewards", DSM_REWARDS_ADDRESS, DSM_REWARDS_ABI],
      ["DSMGovernance", DSM_GOVERNANCE_ADDRESS, DSM_GOVERNANCE_ABI],
      ["DSMTimelock", DSM_TIMELOCK_ADDRESS, DSM_TIMELOCK_ABI],
    ];

    const result: MonitoredContract[] = [];
    for (const [name, addr, abi] of list) {
      if (addr && ethers.isAddress(addr) && addr !== ethers.ZeroAddress) {
        result.push({
          name,
          address: addr.toLowerCase(),
          iface: new ethers.Interface(abi),
        });
      }
    }
    return result;
  }

  /**
   * Run one indexer synchronization batch across all registered smart contracts.
   * Processes only finalized blocks and idempotently records events in database.
   */
  static async sync(): Promise<{ indexedCount: number; lastBlock: number }> {
    return BlockchainService.withFailover(async (provider) => {
      const currentBlock = await provider.getBlockNumber();
      const safeBlock = Math.max(0, currentBlock - FINALITY_CONFIRMATIONS);
      const contracts = this.getMonitoredContracts();
      let totalIndexed = 0;

      for (const contract of contracts) {
        // Read checkpoint for this contract
        const checkpoint = await prisma.syncCheckpoint.findUnique({
          where: {
            contractAddress_chainId: {
              contractAddress: contract.address,
              chainId: TARGET_CHAIN_ID,
            },
          },
        });

        const fromBlock = checkpoint ? checkpoint.lastBlockNumber + 1 : Math.max(0, safeBlock - 1000);
        if (fromBlock > safeBlock) continue;

        // Process in bounded batches (max 500 blocks per RPC call)
        const toBlock = Math.min(safeBlock, fromBlock + 500);

        const logs = await provider.getLogs({
          address: contract.address,
          fromBlock,
          toBlock,
        });

        for (const log of logs) {
          try {
            const parsed = contract.iface.parseLog({
              topics: log.topics as string[],
              data: log.data,
            });

            if (!parsed) continue;

            const txHash = log.transactionHash;
            const logIndex = log.index;

            // Serialize event parameters cleanly
            const params: Record<string, string> = {};
            for (const key of Object.keys(parsed.args)) {
              if (isNaN(Number(key))) {
                const val = parsed.args[key];
                params[key] = typeof val === "bigint" ? val.toString() : String(val);
              }
            }

            // Save event idempotently
            await prisma.contractEvent.upsert({
              where: {
                chainId_txHash_logIndex: {
                  chainId: TARGET_CHAIN_ID,
                  txHash,
                  logIndex,
                },
              },
              update: {
                confirmed: true,
                blockNumber: log.blockNumber,
                blockHash: log.blockHash,
              },
              create: {
                chainId: TARGET_CHAIN_ID,
                contractAddress: contract.address,
                eventName: parsed.name,
                blockNumber: log.blockNumber,
                blockHash: log.blockHash,
                txHash,
                transactionIndex: log.transactionIndex,
                logIndex,
                confirmed: true,
                parametersJson: JSON.stringify(params),
              },
            });

            // Reconcile application database state based on event
            await this.reconcileEvent(contract.name, parsed.name, params, txHash, log.blockNumber);
            totalIndexed++;
          } catch (logErr) {
            LoggerService.warn(`Failed to parse or index log in ${contract.name}: ${logErr}`);
          }
        }

        // Update checkpoint
        await prisma.syncCheckpoint.upsert({
          where: {
            contractAddress_chainId: {
              contractAddress: contract.address,
              chainId: TARGET_CHAIN_ID,
            },
          },
          update: {
            lastBlockNumber: toBlock,
          },
          create: {
            contractAddress: contract.address,
            chainId: TARGET_CHAIN_ID,
            lastBlockNumber: toBlock,
          },
        });
      }

      return { indexedCount: totalIndexed, lastBlock: safeBlock };
    });
  }

  /**
   * Reconcile on-chain contract events with application tables.
   */
  private static async reconcileEvent(
    contractName: string,
    eventName: string,
    params: Record<string, string>,
    txHash: string,
    blockNumber: number
  ) {
    try {
      if (contractName === "DSMToken" && eventName === "Transfer") {
        const from = params.from?.toLowerCase();
        const to = params.to?.toLowerCase();
        const value = params.value || "0";

        if (from && to) {
          await prisma.transaction.upsert({
            where: { hash: txHash },
            update: {
              status: "Success",
              blockNumber,
            },
            create: {
              hash: txHash,
              fromAddress: from,
              toAddress: to,
              value,
              method: "transfer",
              blockNumber,
              status: "Success",
              chainId: TARGET_CHAIN_ID,
            },
          });
        }
      } else if (contractName === "DSMRewards" && eventName === "RewardClaimed") {
        const campaignId = Number(params.campaignId);
        const recipient = params.recipient?.toLowerCase();
        const amount = params.amount || "0";

        if (campaignId && recipient) {
          await prisma.rewardClaim.upsert({
            where: {
              campaignId_recipientAddress: {
                campaignId,
                recipientAddress: recipient,
              },
            },
            update: {
              status: "Confirmed",
              txHash,
            },
            create: {
              campaignId,
              recipientAddress: recipient,
              amount,
              txHash,
              status: "Confirmed",
            },
          });

          await createNotification(
            recipient,
            "ClaimConfirmed",
            "🎁 Reward Claim Finalized",
            `Your claim of ${ethers.formatUnits(amount, 18)} DSM was confirmed on-chain in block #${blockNumber}.`
          );
        }
      } else if (contractName === "DSMGovernance" && eventName === "ProposalExecuted") {
        const id = Number(params.id);
        const proposalId = `DSM-P-${String(id).padStart(3, "0")}`;

        await prisma.proposal.updateMany({
          where: { proposalId },
          data: { status: "Executed" },
        });
      } else if (contractName === "DSMGovernance" && eventName === "ProposalCanceled") {
        const id = Number(params.id);
        const proposalId = `DSM-P-${String(id).padStart(3, "0")}`;

        await prisma.proposal.updateMany({
          where: { proposalId },
          data: { status: "Canceled" },
        });
      }
    } catch (err) {
      LoggerService.warn(`Reconciliation notice for ${contractName}.${eventName}: ${err}`);
    }
  }
}
