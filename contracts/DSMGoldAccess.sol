// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/access/AccessControl.sol";

/**
 * @title DSMGoldAccess
 * @notice Centralised role definitions for DSM Gold contracts.
 * @dev Provides common role constants and basic admin setup. Individual
 *      contracts can inherit this to use the same role identifiers.
 */
contract DSMGoldAccess is AccessControl {
    // Role identifiers – same values must be used across all DSM Gold contracts.
    bytes32 public constant ISSUER_ROLE = keccak256("ISSUER_ROLE");
    bytes32 public constant RESERVE_UPDATER_ROLE = keccak256("RESERVE_UPDATER_ROLE");
    bytes32 public constant REDEMPTION_ROLE = keccak256("REDEMPTION_ROLE");
    bytes32 public constant PAUSER_ROLE = keccak256("PAUSER_ROLE");

    /// @dev Sets the deployer as the default admin.
    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
    }

    // Helper modifiers for readability (optional).
    modifier onlyIssuer() {
        require(hasRole(ISSUER_ROLE, msg.sender), "Caller is not ISSUER");
        _;
    }

    modifier onlyReserveUpdater() {
        require(hasRole(RESERVE_UPDATER_ROLE, msg.sender), "Caller is not RESERVE_UPDATER");
        _;
    }

    modifier onlyRedemption() {
        require(hasRole(REDEMPTION_ROLE, msg.sender), "Caller is not REDEMPTION");
        _;
    }

    modifier onlyPauser() {
        require(hasRole(PAUSER_ROLE, msg.sender), "Caller is not PAUSER");
        _;
    }
}
