// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

/**
 * @title DSMGoldReserve
 * @dev Stores information about verified gold reserves.
 *      Each reserve attestation is identified by a uint256 ID (e.g., a hash
 *      of the auditor's signed report). The contract tracks the total grams
 *      of gold available and the amount already allocated for minting.
 */
contract DSMGoldReserve is AccessControl, Pausable {
    bytes32 public constant RESERVE_UPDATER_ROLE = keccak256("RESERVE_UPDATER_ROLE");

    struct ReserveInfo {
        uint256 totalGrams;        // total grams verified in this reserve
        uint256 allocatedGrams;    // grams already used for token issuance
        string  auditor;           // optional identifier of auditor
        string  reportUri;        // off‑chain URI for the attestation PDF
        bool    active;            // whether the reserve can be used
    }

    // reserveId => ReserveInfo
    mapping(uint256 => ReserveInfo) public reserves;

    event ReserveAdded(uint256 indexed reserveId, uint256 totalGrams, string auditor, string reportUri);
    event ReserveUpdated(uint256 indexed reserveId, uint256 totalGrams, uint256 allocatedGrams, bool active);

    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(RESERVE_UPDATER_ROLE, msg.sender);
    }

    /**
     * @dev Add a new reserve attestation.
     */
    function addReserve(
        uint256 reserveId,
        uint256 totalGrams,
        string calldata auditor,
        string calldata reportUri
    ) external onlyRole(RESERVE_UPDATER_ROLE) whenNotPaused {
        require(reserves[reserveId].totalGrams == 0, "Reserve already exists");
        reserves[reserveId] = ReserveInfo({
            totalGrams: totalGrams,
            allocatedGrams: 0,
            auditor: auditor,
            reportUri: reportUri,
            active: true
        });
        emit ReserveAdded(reserveId, totalGrams, auditor, reportUri);
    }

    /**
     * @dev Update an existing reserve (e.g., after a new audit).
     */
    function updateReserve(
        uint256 reserveId,
        uint256 newTotalGrams,
        bool active
    ) external onlyRole(RESERVE_UPDATER_ROLE) whenNotPaused {
        ReserveInfo storage r = reserves[reserveId];
        require(r.totalGrams > 0, "Reserve does not exist");
        r.totalGrams = newTotalGrams;
        r.active = active;
        emit ReserveUpdated(reserveId, r.totalGrams, r.allocatedGrams, r.active);
    }

    function pause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _pause();
    }

    function unpause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _unpause();
    }

    /**
     * @dev Internal function for the issuer to mark grams as allocated.
     */
    function _allocateGrams(uint256 reserveId, uint256 grams) external onlyRole(RESERVE_UPDATER_ROLE) {
        ReserveInfo storage r = reserves[reserveId];
        require(r.active, "Reserve inactive");
        require(r.allocatedGrams + grams <= r.totalGrams, "Insufficient reserve");
        r.allocatedGrams += grams;
    }
}
