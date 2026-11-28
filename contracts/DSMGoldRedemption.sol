// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./DSMGoldToken.sol";
import "./DSMGoldAccess.sol";

/// @title DSMGoldRedemption
/// @notice Handles redemption requests for DSM Gold tokens, locking/burning tokens and tracking status.
contract DSMGoldRedemption is DSMGoldAccess, ReentrancyGuard {
    enum Status { Pending, Processed, Failed }

    struct Request {
        address user;
        uint256 tokenAmount; // amount of DSMG tokens requested for redemption
        uint256 goldGrams;   // equivalent gold in grams (tokenAmount * DENOMINATION)
        Status status;
        uint256 timestamp;
    }

    DSMGoldToken public immutable token;
    mapping(uint256 => Request) public requests;
    uint256 public nextRequestId;

    event RedemptionRequested(uint256 indexed requestId, address indexed user, uint256 tokenAmount, uint256 goldGrams);
    event RedemptionProcessed(uint256 indexed requestId, address indexed user);
    event RedemptionFailed(uint256 indexed requestId, address indexed user, string reason);

    constructor(address tokenAddress) {
        token = DSMGoldToken(tokenAddress);
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
    }

    /// @notice User calls to request redemption of DSMG tokens for physical gold.
    /// @param tokenAmount Amount of DSMG tokens to redeem.
    function requestRedemption(uint256 tokenAmount) external onlyRole(REDEMPTION_ROLE) nonReentrant {
        require(tokenAmount > 0, "Amount must be >0");
        // Burn tokens from user
        token.burnFrom(msg.sender, tokenAmount);
        uint256 goldGrams = tokenAmount * token.DENOMINATION_GRAMS();
        uint256 requestId = nextRequestId++;
        requests[requestId] = Request({
            user: msg.sender,
            tokenAmount: tokenAmount,
            goldGrams: goldGrams,
            status: Status.Pending,
            timestamp: block.timestamp
        });
        emit RedemptionRequested(requestId, msg.sender, tokenAmount, goldGrams);
    }

    /// @notice Admin marks a redemption as processed after off‑chain gold delivery.
    function markProcessed(uint256 requestId) external onlyRole(DEFAULT_ADMIN_ROLE) {
        Request storage r = requests[requestId];
        require(r.user != address(0), "Invalid request");
        require(r.status == Status.Pending, "Not pending");
        r.status = Status.Processed;
        emit RedemptionProcessed(requestId, r.user);
    }

    /// @notice Admin can mark a redemption as failed and optionally refund tokens.
    function markFailed(uint256 requestId, string calldata reason) external onlyRole(DEFAULT_ADMIN_ROLE) {
        Request storage r = requests[requestId];
        require(r.user != address(0), "Invalid request");
        require(r.status == Status.Pending, "Not pending");
        r.status = Status.Failed;
        // Optionally re‑mint tokens to user if redemption cannot be fulfilled
        token.mint(r.user, r.tokenAmount);
        emit RedemptionFailed(requestId, r.user, reason);
    }
}
