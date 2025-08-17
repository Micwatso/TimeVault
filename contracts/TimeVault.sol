// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

/// @title TimeVault - A timelock contract for locking ERC20 tokens until a future time
contract TimeVault is Ownable {
    error TimeVault_NotUnlockableYet(uint256 unlockTime, uint256 currentTime);
    error TimeVault_AlreadyWithdrawn();
    error TimeVault_NothingToWithdraw();

    struct Vault {
        uint256 amount;
        uint256 unlockTime;
        bool withdrawn;
    }

    constructor() {}

    mapping(address => Vault) private _vaults;

    event Locked(address indexed user, uint256 amount, uint256 unlockTime);
    event Unlocked(address indexed user, uint256 amount);

    function lock(uint256 unlockTime) external payable {
        require(msg.value > 0, "No ETH sent");

        Vault storage userVault = _vaults[msg.sender];
        require(userVault.amount == 0, "Vault already exists");

        _vaults[msg.sender] = Vault({
            amount: msg.value,
            unlockTime: unlockTime,
            withdrawn: false
        });

        emit Locked(msg.sender, msg.value, unlockTime);
    }

    function unlock() external {
        Vault storage userVault = _vaults[msg.sender];

        if (userVault.amount == 0) revert TimeVault_NothingToWithdraw();
        if (userVault.withdrawn) revert TimeVault_AlreadyWithdrawn();
        if (block.timestamp < userVault.unlockTime) {
            revert TimeVault_NotUnlockableYet({
                unlockTime: userVault.unlockTime,
                currentTime: block.timestamp
            });
        }

        userVault.withdrawn = true;
        payable(msg.sender).transfer(userVault.amount);

        emit Unlocked(msg.sender, userVault.amount);
    }

    function getVault(address user) external view returns (Vault memory) {
        return _vaults[user];
    }
}
