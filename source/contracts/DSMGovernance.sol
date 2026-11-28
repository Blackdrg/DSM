// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title DSMGovernance
 * @dev On-chain decentralized voting and proposal system for DSM Coin holders.
 * Enforces proposal thresholds, quorum requirements, vote recording, and execution status.
 */
contract DSMGovernance is ReentrancyGuard {
    IERC20 public immutable dsmToken;

    enum ProposalState { Active, Passed, Defeated, Executed, Canceled }
    enum VoteType { Against, For, Abstain }

    struct Proposal {
        uint256 id;
        address proposer;
        string title;
        string description;
        uint256 startTime;
        uint256 endTime;
        uint256 forVotes;
        uint256 againstVotes;
        uint256 abstainVotes;
        bool executed;
    }

    uint256 public proposalCount;
    uint256 public constant PROPOSAL_THRESHOLD = 100_000 * 10**18; // 100k DSM required to propose
    uint256 public constant QUORUM_VOTES = 5_000_000 * 10**18;     // 5M DSM minimum quorum
    uint256 public constant VOTING_DURATION = 3 days;

    mapping(uint256 => Proposal) public proposals;
    mapping(uint256 => bool) public proposalCanceled;
    mapping(uint256 => mapping(address => bool)) public hasVoted;
    mapping(uint256 => mapping(address => uint256)) public userVoteWeight;

    // Events
    event ProposalCreated(
        uint256 indexed id,
        address indexed proposer,
        string title,
        uint256 startTime,
        uint256 endTime
    );
    event VoteCast(
        address indexed voter,
        uint256 indexed proposalId,
        VoteType support,
        uint256 weight
    );
    event ProposalExecuted(uint256 indexed id);
    event ProposalCanceled(uint256 indexed id);

    // Errors
    error BelowProposalThreshold();
    error VotingNotActive();
    error AlreadyVoted();
    error NoVotingPower();
    error InvalidProposal();
    error InvalidProposalInput();
    error OnlyProposer();
    error QuorumNotReached();
    error ProposalNotPassed();
    error AlreadyExecuted();
    error AlreadyCanceled();

    constructor(address _dsmToken) {
        require(_dsmToken != address(0), "Invalid token address");
        dsmToken = IERC20(_dsmToken);
    }

    /**
     * @notice Create a new on-chain governance proposal.
     */
    function createProposal(string calldata title, string calldata description)
        external
        returns (uint256)
    {
        if (bytes(title).length == 0 || bytes(title).length > 200 || bytes(description).length == 0) {
            revert InvalidProposalInput();
        }
        if (dsmToken.balanceOf(msg.sender) < PROPOSAL_THRESHOLD) {
            revert BelowProposalThreshold();
        }

        proposalCount++;
        uint256 proposalId = proposalCount;

        proposals[proposalId] = Proposal({
            id: proposalId,
            proposer: msg.sender,
            title: title,
            description: description,
            startTime: block.timestamp,
            endTime: block.timestamp + VOTING_DURATION,
            forVotes: 0,
            againstVotes: 0,
            abstainVotes: 0,
            executed: false
        });

        emit ProposalCreated(proposalId, msg.sender, title, block.timestamp, block.timestamp + VOTING_DURATION);
        return proposalId;
    }

    /**
     * @notice Cast vote with token balance weight.
     */
    function castVote(uint256 proposalId, VoteType support) external nonReentrant {
        Proposal storage p = proposals[proposalId];
        if (p.id == 0) revert InvalidProposal();
        if (proposalCanceled[proposalId]) revert AlreadyCanceled();
        if (block.timestamp < p.startTime || block.timestamp > p.endTime) revert VotingNotActive();
        if (hasVoted[proposalId][msg.sender]) revert AlreadyVoted();

        uint256 weight = dsmToken.balanceOf(msg.sender);
        if (weight == 0) revert NoVotingPower();

        hasVoted[proposalId][msg.sender] = true;
        userVoteWeight[proposalId][msg.sender] = weight;

        if (support == VoteType.For) {
            p.forVotes += weight;
        } else if (support == VoteType.Against) {
            p.againstVotes += weight;
        } else {
            p.abstainVotes += weight;
        }

        emit VoteCast(msg.sender, proposalId, support, weight);
    }

    /**
     * @notice Query current state of a proposal.
     */
    function state(uint256 proposalId) public view returns (ProposalState) {
        Proposal storage p = proposals[proposalId];
        if (p.id == 0) revert InvalidProposal();

        if (proposalCanceled[proposalId]) return ProposalState.Canceled;
        if (p.executed) return ProposalState.Executed;
        if (block.timestamp <= p.endTime) return ProposalState.Active;

        uint256 totalVotes = p.forVotes + p.againstVotes + p.abstainVotes;
        if (totalVotes < QUORUM_VOTES) {
            return ProposalState.Defeated;
        }

        if (p.forVotes > p.againstVotes) {
            return ProposalState.Passed;
        } else {
            return ProposalState.Defeated;
        }
    }

    /**
     * @notice Cancel an active proposal (only callable by the original proposer before execution).
     */
    function cancelProposal(uint256 proposalId) external {
        Proposal storage p = proposals[proposalId];
        if (p.id == 0) revert InvalidProposal();
        if (msg.sender != p.proposer) revert OnlyProposer();
        if (p.executed) revert AlreadyExecuted();
        if (proposalCanceled[proposalId]) revert AlreadyCanceled();

        proposalCanceled[proposalId] = true;
        emit ProposalCanceled(proposalId);
    }

    /**
     * @notice Mark a passed proposal as executed.
     */
    function executeProposal(uint256 proposalId) external {
        Proposal storage p = proposals[proposalId];
        if (p.id == 0) revert InvalidProposal();
        if (p.executed) revert AlreadyExecuted();
        if (state(proposalId) != ProposalState.Passed) revert ProposalNotPassed();

        p.executed = true;
        emit ProposalExecuted(proposalId);
    }
}
