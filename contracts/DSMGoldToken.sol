// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

/**
 * @title DSMGoldToken
 * @dev ERC20 token representing DSM Gold (DSMG).
 *      1 DSMG = 0.1 gram of 999/999.9 fine gold (configurable via constant).
 *      Minting and burning are controlled by the DSMGoldIssuer contract
 *      via the MINTER_ROLE. All privileged functions are protected by
 *      AccessControl and Pausable to allow emergency shutdown.
 */
contract DSMGoldToken is ERC20Burnable, AccessControl, Pausable {
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    bytes32 public constant PAUSER_ROLE = keccak256("PAUSER_ROLE");
    uint256 public constant DENOMINATION_GRAMS = 1e17; // 0.1 gram per DSMG (18 decimals)

    // Token has 18 decimals like typical ERC20 – denomination handled off‑chain
    constructor() ERC20("DSM Gold", "DSMG") {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(MINTER_ROLE, msg.sender);
        _grantRole(PAUSER_ROLE, msg.sender);
    }

    function mint(address to, uint256 amount) external onlyRole(MINTER_ROLE) whenNotPaused {
        _mint(to, amount);
        emit Minted(to, amount);
    }

    function burn(address from, uint256 amount) external onlyRole(MINTER_ROLE) whenNotPaused {
        _burn(from, amount);
        emit Burned(from, amount);
    }

    // Expose burnFrom for redemption contract
    function burnFrom(address account, uint256 amount) public override onlyRole(MINTER_ROLE) whenNotPaused {
        _burn(account, amount);
        emit Burned(account, amount);
    }

    function pause() external onlyRole(PAUSER_ROLE) {
        _pause();
    }

    function unpause() external onlyRole(PAUSER_ROLE) {
        _unpause();
    }

    // ERC20 hooks to respect pause state
    function _update(address from, address to, uint256 value) internal override whenNotPaused {
        super._update(from, to, value);
    }


    event Minted(address indexed to, uint256 amount);
    event Burned(address indexed from, uint256 amount);
}
