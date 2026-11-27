export const DSM_ABI = [
  // ERC-20 standard methods
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function totalSupply() view returns (uint256)",
  "function balanceOf(address owner) view returns (uint256)",
  "function transfer(address to, uint256 amount) returns (bool)",
  "function allowance(address owner, address spender) view returns (uint256)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function transferFrom(address from, address to, uint256 amount) returns (bool)",
  
  // Custom Constants & Events
  "function TOTAL_SUPPLY_CAP() view returns (uint256)",
  "function ALLOCATION_PUBLIC() view returns (uint256)",
  "function ALLOCATION_LIQUIDITY() view returns (uint256)",
  "function ALLOCATION_REWARDS() view returns (uint256)",
  "function ALLOCATION_DEVELOPMENT() view returns (uint256)",
  "function ALLOCATION_TREASURY() view returns (uint256)",
  "event Transfer(address indexed from, address indexed to, uint256 value)",
  "event Approval(address indexed owner, address indexed spender, uint256 value)",
  "event InitialAllocationsDistributed(address indexed publicWallet, address indexed liquidityWallet, address indexed rewardsWallet, address developmentWallet, address treasuryWallet)"
];

export const DSM_REWARDS_ABI = [
  "function campaignCount() view returns (uint256)",
  "function totalReservedRewards() view returns (uint256)",
  "function campaigns(uint256) view returns (string title, uint256 rewardPerClaim, uint256 maxClaims, uint256 totalClaimed, uint256 deadline, bool active)",
  "function hasClaimed(uint256, address) view returns (bool)",
  "function isWhitelisted(uint256, address) view returns (bool)",
  "function claimReward(uint256 campaignId)",
  "event CampaignCreated(uint256 indexed campaignId, string title, uint256 rewardPerClaim, uint256 maxClaims, uint256 deadline)",
  "event RewardClaimed(uint256 indexed campaignId, address indexed recipient, uint256 amount)",
  "event CampaignStatusUpdated(uint256 indexed campaignId, bool active)",
  "event CampaignClosed(uint256 indexed campaignId, uint256 releasedReserve)"
];

export const DSM_GOVERNANCE_ABI = [
  "function proposalCount() view returns (uint256)",
  "function PROPOSAL_THRESHOLD() view returns (uint256)",
  "function QUORUM_VOTES() view returns (uint256)",
  "function VOTING_DURATION() view returns (uint256)",
  "function proposals(uint256) view returns (uint256 id, address proposer, string title, string description, uint256 startTime, uint256 endTime, uint256 forVotes, uint256 againstVotes, uint256 abstainVotes, bool executed)",
  "function state(uint256 proposalId) view returns (uint8)",
  "function createProposal(string title, string description) returns (uint256)",
  "function castVote(uint256 proposalId, uint8 support)",
  "function executeProposal(uint256 proposalId)",
  "function cancelProposal(uint256 proposalId)",
  "event ProposalCreated(uint256 indexed id, address indexed proposer, string title, uint256 startTime, uint256 endTime)",
  "event VoteCast(address indexed voter, uint256 indexed proposalId, uint8 support, uint256 weight)",
  "event ProposalExecuted(uint256 indexed id)",
  "event ProposalCanceled(uint256 indexed id)"
];

export const DSM_TIMELOCK_ABI = [
  "function lockCount() view returns (uint256)",
  "function locks(uint256) view returns (uint256 id, address beneficiary, uint256 amount, uint256 releaseTime, bool released)",
  "function createLock(address beneficiary, uint256 amount, uint256 releaseTime) returns (uint256)",
  "function release(uint256 lockId)",
  "event LockCreated(uint256 indexed id, address indexed beneficiary, uint256 amount, uint256 releaseTime)",
  "event TokensReleased(uint256 indexed id, address indexed beneficiary, uint256 amount)"
];
