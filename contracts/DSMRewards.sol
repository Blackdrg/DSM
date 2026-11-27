// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title DSMRewards
 * @dev Non-custodial community reward distribution contract for DSM Coin.
 * Supports campaign creation, authorized claims, duplicate claim prevention,
 * and transparent event logging.
 */
contract DSMRewards is ReentrancyGuard {
    using SafeERC20 for IERC20;

    IERC20 public immutable dsmToken;
    address public immutable admin;

    struct Campaign {
        string title;
        uint256 rewardPerClaim;
        uint256 maxClaims;
        uint256 totalClaimed;
        uint256 deadline;
        bool active;
    }

    uint256 public campaignCount;
    uint256 public totalReservedRewards;
    uint256 public constant MAX_WHITELIST_BATCH = 200;
    mapping(uint256 => Campaign) public campaigns;
    mapping(uint256 => mapping(address => bool)) public hasClaimed;
    mapping(uint256 => mapping(address => bool)) public isWhitelisted;
    mapping(uint256 => bool) public campaignClosed;

    // Events
    event CampaignCreated(
        uint256 indexed campaignId,
        string title,
        uint256 rewardPerClaim,
        uint256 maxClaims,
        uint256 deadline
    );
    event RewardClaimed(
        uint256 indexed campaignId,
        address indexed recipient,
        uint256 amount
    );
    event CampaignStatusUpdated(uint256 indexed campaignId, bool active);
    event CampaignClosed(uint256 indexed campaignId, uint256 releasedReserve);
    event TokensRecovered(address indexed recipient, uint256 amount);

    // Errors
    error OnlyAdmin();
    error CampaignNotActive();
    error CampaignExpired();
    error CampaignExhausted();
    error AlreadyClaimed();
    error NotWhitelisted();
    error InvalidParameters();
    error InsufficientContractBalance();
    error BatchTooLarge();

    modifier onlyAdmin() {
        if (msg.sender != admin) revert OnlyAdmin();
        _;
    }

    constructor(address _dsmToken) {
        if (_dsmToken == address(0)) revert InvalidParameters();
        dsmToken = IERC20(_dsmToken);
        admin = msg.sender;
    }

    /**
     * @notice Create a new reward campaign.
     * @dev Requires sufficient unreserved DSM balance in the contract to cover maxClaims * rewardPerClaim.
     */
    function createCampaign(
        string calldata title,
        uint256 rewardPerClaim,
        uint256 maxClaims,
        uint256 duration
    ) external onlyAdmin returns (uint256) {
        if (bytes(title).length == 0 || rewardPerClaim == 0 || maxClaims == 0 || duration == 0) {
            revert InvalidParameters();
        }

        uint256 requiredReserve = rewardPerClaim * maxClaims;
        uint256 availableBalance = dsmToken.balanceOf(address(this)) - totalReservedRewards;
        if (requiredReserve > availableBalance) revert InsufficientContractBalance();

        totalReservedRewards += requiredReserve;
        campaignCount++;
        uint256 campaignId = campaignCount;

        campaigns[campaignId] = Campaign({
            title: title,
            rewardPerClaim: rewardPerClaim,
            maxClaims: maxClaims,
            totalClaimed: 0,
            deadline: block.timestamp + duration,
            active: true
        });

        emit CampaignCreated(campaignId, title, rewardPerClaim, maxClaims, block.timestamp + duration);
        return campaignId;
    }

    /**
     * @notice Add authorized eligible recipient addresses for a campaign.
     */
    function whitelistRecipients(
        uint256 campaignId,
        address[] calldata recipients
    ) external onlyAdmin {
        if (campaignId == 0 || campaignId > campaignCount) revert InvalidParameters();
        if (recipients.length > MAX_WHITELIST_BATCH) revert BatchTooLarge();
        for (uint256 i = 0; i < recipients.length; i++) {
            if (recipients[i] == address(0)) revert InvalidParameters();
            isWhitelisted[campaignId][recipients[i]] = true;
        }
    }

    /**
     * @notice Claim reward for an eligible community member.
     */
    function claimReward(uint256 campaignId) external nonReentrant {
        if (campaignId == 0 || campaignId > campaignCount) revert InvalidParameters();
        Campaign storage camp = campaigns[campaignId];

        if (!camp.active) revert CampaignNotActive();
        if (block.timestamp > camp.deadline) revert CampaignExpired();
        if (camp.totalClaimed >= camp.maxClaims) revert CampaignExhausted();
        if (hasClaimed[campaignId][msg.sender]) revert AlreadyClaimed();
        if (!isWhitelisted[campaignId][msg.sender]) revert NotWhitelisted();

        hasClaimed[campaignId][msg.sender] = true;
        camp.totalClaimed++;
        totalReservedRewards -= camp.rewardPerClaim;

        dsmToken.safeTransfer(msg.sender, camp.rewardPerClaim);

        emit RewardClaimed(campaignId, msg.sender, camp.rewardPerClaim);
    }

    /**
     * @notice Activate or deactivate a campaign.
     */
    function setCampaignStatus(uint256 campaignId, bool active) external onlyAdmin {
        if (campaignId == 0 || campaignId > campaignCount || campaignClosed[campaignId]) {
            revert InvalidParameters();
        }
        campaigns[campaignId].active = active;
        emit CampaignStatusUpdated(campaignId, active);
    }

    /**
     * @notice Permanently close a campaign and release its unspent reserved tokens for recovery or new campaigns.
     */
    function closeCampaign(uint256 campaignId) external onlyAdmin {
        if (campaignId == 0 || campaignId > campaignCount || campaignClosed[campaignId]) {
            revert InvalidParameters();
        }
        Campaign storage camp = campaigns[campaignId];
        camp.active = false;
        campaignClosed[campaignId] = true;

        uint256 unspentClaims = camp.maxClaims - camp.totalClaimed;
        uint256 releasedReserve = unspentClaims * camp.rewardPerClaim;
        totalReservedRewards -= releasedReserve;

        emit CampaignClosed(campaignId, releasedReserve);
    }

    /**
     * @notice Recover unreserved DSM tokens back to admin/rewards wallet without draining active campaigns.
     */
    function recoverRemainingTokens(address to) external onlyAdmin {
        if (to == address(0)) revert InvalidParameters();
        uint256 balance = dsmToken.balanceOf(address(this));
        uint256 recoverable = balance > totalReservedRewards ? balance - totalReservedRewards : 0;
        if (recoverable == 0) revert InsufficientContractBalance();
        dsmToken.safeTransfer(to, recoverable);
        emit TokensRecovered(to, recoverable);
    }
}
