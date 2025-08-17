# TimeVault

## Overview

**TimeVault** is a simple and secure Ethereum smart contract that allows users to lock
ETH-only (no ERC20 support) until a specified unlock time. Users can deposit ETH into the
contract and withdraw it only after the unlock time has passed, providing a trustless timelock mechanism.

## Features

- Lock ETH with a user-defined unlock timestamp
- Single vault per user to keep funds separate and secure
- Custom errors for efficient gas usage and clear revert reasons
- Public getter to check vault details
- Emits events on locking and unlocking for easy tracking

## How It Works

1. **Lock:** Users call `lock(unlockTime)` and send ETH. Only one vault per user is allowed.
2. **Unlock:** After the unlock time, users can call `unlock()` to withdraw their ETH.
3. **Query:** Anyone can check vault info with `getVault(address)`.

## Installation

Make sure you have [Node.js](https://nodejs.org/) and [npm](https://www.npmjs.com/) installed.

Clone the repository:

git clone https://github.com/yourusername/TimeVault.git
cd TimeVault

## Install dependencies:

npm install

## Running Tests

npx hardhat test

## Deployment

npx hardhat run scripts/deploy.js --network localhost

Configure `hardhat.config.js` to deploy on other networks

## Custom Errors

This contract uses custom errors rather than string-based require messages.
This approach saves gas and provides precise revert reasons:

	- TimeVault_NotUnlockableYet(uint256 unlockTime, uint256 currentTime)

	- TimeVault_AlreadyWithdrawn()

	- TimeVault_NothingToWithdraw()

These errors help with debugging and improve contract efficiency.

## Security Considerations

Only one vault allowed per user to avoid complexity.

State updates happen before ETH transfers to prevent reentrancy.

Uses Solidity 0.8.x built-in overflow checks — no SafeMath needed.

Emits events for monitoring on-chain activity.

## License

This project is licensed under the MIT License.