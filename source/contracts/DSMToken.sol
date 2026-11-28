// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/**
 * @title DSMToken
 * @dev DSM Coin (DSM) ERC-20 implementation on BNB Smart Chain.
 * Total Supply: 1,000,000,000 DSM (18 decimals).
 * Fully fixed supply minted once in constructor to 5 distinct allocation wallets.
 * No additional minting functions exist. No transfer taxes or blacklists.
 */
contract DSMToken is ERC20 {
    // Custom errors for gas efficiency and clear reverts
    error InvalidZeroAddress();
    error DuplicateRecipientAddress();

    // Allocation Constants (scaled to 18 decimals)
    uint256 public constant TOTAL_SUPPLY_CAP = 1_000_000_000 * 10**18;
    uint256 public constant ALLOCATION_PUBLIC = 450_000_000 * 10**18;      // 45%
    uint256 public constant ALLOCATION_LIQUIDITY = 200_000_000 * 10**18;   // 20%
    uint256 public constant ALLOCATION_REWARDS = 150_000_000 * 10**18;     // 15%
    uint256 public constant ALLOCATION_DEVELOPMENT = 100_000_000 * 10**18; // 10%
    uint256 public constant ALLOCATION_TREASURY = 100_000_000 * 10**18;    // 10%

    // Event emitted upon successful initial allocation distribution
    event InitialAllocationsDistributed(
        address indexed publicWallet,
        address indexed liquidityWallet,
        address indexed rewardsWallet,
        address developmentWallet,
        address treasuryWallet
    );

    /**
     * @notice Constructor validates recipients and distributes initial allocations.
     * @param publicWallet Recipient address for Public / Community (45%)
     * @param liquidityWallet Recipient address for Initial Liquidity (20%)
     * @param rewardsWallet Recipient address for Community Rewards (15%)
     * @param developmentWallet Recipient address for Development / Operations (10%)
     * @param treasuryWallet Recipient address for Treasury (10%)
     */
    constructor(
        address publicWallet,
        address liquidityWallet,
        address rewardsWallet,
        address developmentWallet,
        address treasuryWallet
    ) ERC20("DSM Coin", "DSM") {
        // Validate that no recipient address is zero
        if (
            publicWallet == address(0) ||
            liquidityWallet == address(0) ||
            rewardsWallet == address(0) ||
            developmentWallet == address(0) ||
            treasuryWallet == address(0)
        ) {
            revert InvalidZeroAddress();
        }

        // Validate that all 5 recipient addresses are distinct
        if (
            publicWallet == liquidityWallet ||
            publicWallet == rewardsWallet ||
            publicWallet == developmentWallet ||
            publicWallet == treasuryWallet ||
            liquidityWallet == rewardsWallet ||
            liquidityWallet == developmentWallet ||
            liquidityWallet == treasuryWallet ||
            rewardsWallet == developmentWallet ||
            rewardsWallet == treasuryWallet ||
            developmentWallet == treasuryWallet
        ) {
            revert DuplicateRecipientAddress();
        }

        // Exact distribution summing to 1,000,000,000 DSM
        _mint(publicWallet, ALLOCATION_PUBLIC);
        _mint(liquidityWallet, ALLOCATION_LIQUIDITY);
        _mint(rewardsWallet, ALLOCATION_REWARDS);
        _mint(developmentWallet, ALLOCATION_DEVELOPMENT);
        _mint(treasuryWallet, ALLOCATION_TREASURY);

        emit InitialAllocationsDistributed(
            publicWallet,
            liquidityWallet,
            rewardsWallet,
            developmentWallet,
            treasuryWallet
        );
    }
}
