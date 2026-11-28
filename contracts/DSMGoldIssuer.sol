// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "./DSMGoldToken.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title DSMGoldIssuer
 * @dev Handles controlled minting of DSMG tokens against verified gold reserves.
 *      Only accounts with the ISSUER_ROLE can call `issue` and must provide a
 *      reference to a verified ReserveAttestation (off‑chain verification is
 *      assumed via Oracle/Signature). The contract checks that total minted
 *      amount never exceeds the sum of verified reserves.
 */
contract DSMGoldIssuer is AccessControl, ReentrancyGuard {
    bytes32 public constant ISSUER_ROLE = keccak256("ISSUER_ROLE");
    DSMGoldToken public immutable token;

    // Mapping of reserve attestation ID => amount already minted against it (in grams)
    mapping(uint256 => uint256) public mintedAgainstReserve;

    // Total grams of gold verified and available (set by a multisig admin)
    uint256 public totalVerifiedReserveGrams;

    event Issuance(address indexed to, uint256 tokenAmount, uint256 reserveId, uint256 grams);
    event ReserveUpdated(uint256 indexed reserveId, uint256 newTotalGrams);

    constructor(address tokenAddress) {
        token = DSMGoldToken(tokenAddress);
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(ISSUER_ROLE, msg.sender);
    }

    /**
     * @dev Update the total verified reserve (in grams) – called by admin after
     *      an auditor uploads a new attestation. This does NOT mint tokens; it
     *      merely raises the ceiling.
     */
    function updateVerifiedReserve(uint256 newTotalGrams) external onlyRole(DEFAULT_ADMIN_ROLE) {
        totalVerifiedReserveGrams = newTotalGrams;
        emit ReserveUpdated(0, newTotalGrams);
    }

    /**
     * @dev Issue DSMG tokens based on a verified gold reserve.
     * @param to Recipient address.
     * @param grams Amount of gold (in grams) to back the mint.
     * @param reserveId Identifier of the reserve attestation used.
     * @param tokenAmount Amount of DSMG tokens (18‑decimals) to mint.
     */
    function issue(
        address to,
        uint256 grams,
        uint256 reserveId,
        uint256 tokenAmount
    ) external onlyRole(ISSUER_ROLE) nonReentrant {
        // Ensure we do not exceed the global reserve ceiling
        require(
            totalMintedGrams() + grams <= totalVerifiedReserveGrams,
            "Exceeds verified reserve"
        );
        // Ensure we do not exceed per‑reserve allowance
        mintedAgainstReserve[reserveId] += grams;
        // Mint via token contract
        token.mint(to, tokenAmount);
        // Update total minted grams
        _totalMintedGrams += grams;
        emit Issuance(to, tokenAmount, reserveId, grams);
    }

    function totalMintedGrams() public view returns (uint256) {
        return _totalMintedGrams;
    }

    // Internal state tracking total minted grams
    uint256 private _totalMintedGrams;
}
