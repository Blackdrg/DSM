import { ethers } from "ethers";

export interface ProposalRecord {
  id: string;
  title: string;
  description: string;
  category: "Ecosystem" | "Treasury" | "Marketing" | "Technical";
  author: string;
  votesFor: bigint;
  votesAgainst: bigint;
  quorumNeeded: bigint;
  status: "Active" | "Passed" | "Defeated" | "Executed";
  createdAt: string;
  deadline: string;
}

export interface VoteRecord {
  proposalId: string;
  voter: string;
  choice: "For" | "Against" | "Abstain";
  weight: bigint;
  signature?: string;
  txHash?: string;
  timestamp: string;
}

// In-memory persistent service backing the Next.js Route Handlers
const proposalsList: ProposalRecord[] = [
  {
    id: "DSM-P-001",
    title: "Deploy Dedicated PinkLock 1-Year LP Lock on PancakeSwap",
    description: "Lock 100% of the initial 200,000,000 DSM / BNB Liquidity Pool tokens for 365 days on PinkLock upon mainnet deployment.",
    category: "Treasury",
    author: "0x3841a1B2C8d8Eb9A93427E87140B480436dF0381",
    votesFor: 8450000n * 10n**18n,
    votesAgainst: 120000n * 10n**18n,
    quorumNeeded: 5000000n * 10n**18n,
    status: "Active",
    createdAt: "2026-11-20T10:00:00Z",
    deadline: "2026-12-05T23:59:59Z",
  },
  {
    id: "DSM-P-002",
    title: "Launch Global Multi-Language Meme Ambassador Program",
    description: "Allocate 5,000,000 DSM from the Community Rewards pool to fund regional ambassador hubs across India, SE Asia, and Europe.",
    category: "Ecosystem",
    author: "0x89205A3A3b2A69De6Dbf7f01ED13B2108B2c43e7",
    votesFor: 12800000n * 10n**18n,
    votesAgainst: 450000n * 10n**18n,
    quorumNeeded: 5000000n * 10n**18n,
    status: "Passed",
    createdAt: "2026-11-15T12:00:00Z",
    deadline: "2026-11-25T23:59:59Z",
  },
  {
    id: "DSM-P-003",
    title: "Sponsor External CertiK / PeckShield Security Audit",
    description: "Allocate operational budget towards engaging an independent smart contract security auditor prior to CEX discussions.",
    category: "Technical",
    author: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
    votesFor: 6200000n * 10n**18n,
    votesAgainst: 190000n * 10n**18n,
    quorumNeeded: 5000000n * 10n**18n,
    status: "Active",
    createdAt: "2026-11-22T14:30:00Z",
    deadline: "2026-12-10T23:59:59Z",
  },
];

const votesLog: VoteRecord[] = [];

export class ProposalService {
  static getProposals(category?: string, status?: string) {
    let result = [...proposalsList];
    if (category && category !== "All") {
      result = result.filter((p) => p.category.toLowerCase() === category.toLowerCase());
    }
    if (status && status !== "All") {
      result = result.filter((p) => p.status.toLowerCase() === status.toLowerCase());
    }

    return result.map((p) => ({
      ...p,
      votesFor: ethers.formatUnits(p.votesFor, 18),
      votesAgainst: ethers.formatUnits(p.votesAgainst, 18),
      quorumNeeded: ethers.formatUnits(p.quorumNeeded, 18),
    }));
  }

  static getProposalById(id: string) {
    const p = proposalsList.find((item) => item.id.toLowerCase() === id.toLowerCase());
    if (!p) return null;
    return {
      ...p,
      votesFor: ethers.formatUnits(p.votesFor, 18),
      votesAgainst: ethers.formatUnits(p.votesAgainst, 18),
      quorumNeeded: ethers.formatUnits(p.quorumNeeded, 18),
    };
  }

  static createProposal(data: {
    title: string;
    description: string;
    category: "Ecosystem" | "Treasury" | "Marketing" | "Technical";
    author: string;
  }) {
    const nextId = `DSM-P-00${proposalsList.length + 1}`;
    const newProposal: ProposalRecord = {
      id: nextId,
      title: data.title.trim(),
      description: data.description.trim(),
      category: data.category,
      author: ethers.getAddress(data.author),
      votesFor: 0n,
      votesAgainst: 0n,
      quorumNeeded: 5000000n * 10n**18n,
      status: "Active",
      createdAt: new Date().toISOString(),
      deadline: new Date(Date.now() + 14 * 86400 * 1000).toISOString(),
    };

    proposalsList.unshift(newProposal);
    return this.getProposalById(nextId);
  }

  static recordVote(data: {
    proposalId: string;
    voter: string;
    choice: "For" | "Against" | "Abstain";
    weight: string;
    signature?: string;
    txHash?: string;
  }) {
    const proposal = proposalsList.find((p) => p.id.toLowerCase() === data.proposalId.toLowerCase());
    if (!proposal) throw new Error("Proposal not found");

    const voterAddress = ethers.getAddress(data.voter);
    const existing = votesLog.find(
      (v) => v.proposalId === proposal.id && v.voter.toLowerCase() === voterAddress.toLowerCase()
    );
    if (existing) throw new Error("Wallet has already voted on this proposal");

    const weightBigInt = ethers.parseUnits(data.weight || "1000", 18);

    if (data.choice === "For") {
      proposal.votesFor += weightBigInt;
    } else if (data.choice === "Against") {
      proposal.votesAgainst += weightBigInt;
    }

    votesLog.push({
      proposalId: proposal.id,
      voter: voterAddress,
      choice: data.choice,
      weight: weightBigInt,
      signature: data.signature,
      txHash: data.txHash,
      timestamp: new Date().toISOString(),
    });

    return { success: true, updatedProposal: this.getProposalById(proposal.id) };
  }
}
