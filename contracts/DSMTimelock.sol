// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title DSMTimelock
 * @dev Time-locked custody vault for DSM Treasury, Development, or Liquidity allocations.
 * Ensures zero withdrawal before explicit mathematical lock deadlines.
 */
contract DSMTimelock is ReentrancyGuard {
    using SafeERC20 for IERC20;

    IERC20 public immutable token;
    address public immutable owner;

    struct LockSchedule {
        uint256 id;
        address beneficiary;
        uint256 amount;
        uint256 releaseTime;
        bool released;
    }

    uint256 public lockCount;
    mapping(uint256 => LockSchedule) public locks;

    // Events
    event LockCreated(uint256 indexed id, address indexed beneficiary, uint256 amount, uint256 releaseTime);
    event TokensReleased(uint256 indexed id, address indexed beneficiary, uint256 amount);

    // Errors
    error OnlyOwner();
    error OnlyBeneficiary();
    error InvalidLockId();
    error ReleaseTimeInPast();
    error InvalidBeneficiary();
    error ZeroAmount();
    error LockNotExpired(uint256 releaseTime);
    error AlreadyReleased();

    modifier onlyOwner() {
        if (msg.sender != owner) revert OnlyOwner();
        _;
    }

    constructor(address _token) {
        require(_token != address(0), "Invalid token");
        token = IERC20(_token);
        owner = msg.sender;
    }

    /**
     * @notice Create a time-lock for tokens deposited into this contract.
     */
    function createLock(
        address beneficiary,
        uint256 amount,
        uint256 releaseTime
    ) external onlyOwner nonReentrant returns (uint256) {
        if (beneficiary == address(0)) revert InvalidBeneficiary();
        if (amount == 0) revert ZeroAmount();
        if (releaseTime <= block.timestamp) revert ReleaseTimeInPast();

        token.safeTransferFrom(msg.sender, address(this), amount);

        lockCount++;
        uint256 lockId = lockCount;

        locks[lockId] = LockSchedule({
            id: lockId,
            beneficiary: beneficiary,
            amount: amount,
            releaseTime: releaseTime,
            released: false
        });

        emit LockCreated(lockId, beneficiary, amount, releaseTime);
        return lockId;
    }

    /**
     * @notice Release tokens to the beneficiary after the lock deadline has expired.
     */
    function release(uint256 lockId) external nonReentrant {
        if (lockId == 0 || lockId > lockCount) revert InvalidLockId();
        LockSchedule storage lockItem = locks[lockId];
        if (msg.sender != lockItem.beneficiary) revert OnlyBeneficiary();
        if (lockItem.released) revert AlreadyReleased();
        if (block.timestamp < lockItem.releaseTime) revert LockNotExpired(lockItem.releaseTime);

        lockItem.released = true;
        token.safeTransfer(lockItem.beneficiary, lockItem.amount);

        emit TokensReleased(lockId, lockItem.beneficiary, lockItem.amount);
    }
}
