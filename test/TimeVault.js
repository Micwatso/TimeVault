const { expect } = require("chai");
const { ethers } = require("hardhat");

const { parseEther } = ethers;

describe("TimeVault", function () {
  let TimeVault, timeVault, owner, user;
  const oneETH = parseEther("1");

  beforeEach(async function () {
    [owner, user] = await ethers.getSigners();
    TimeVault = await ethers.getContractFactory("TimeVault");
    timeVault = await TimeVault.deploy();
  });

  describe("Deployment", function () {
    it("Owner should be deployer", async function () {
      expect(await timeVault.owner()).to.equal(owner.address);
    });
  });

  describe("Lock", function () {
    it("Should revert if no ETH is sent", async function () {
      await expect(timeVault.connect(user).lock(1000)).to.be.revertedWith("No ETH sent");
    });

    it("Should allow locking ETH until unlockTime", async function () {
      const now = (await ethers.provider.getBlock("latest")).timestamp;
      const unlockTime = now + 60; // 1 minute later

      await expect(
        timeVault.connect(user).lock(unlockTime, { value: oneETH })
      ).to.emit(timeVault, "Locked").withArgs(user.address, oneETH, unlockTime);

      const vault = await timeVault.getVault(user.address);
      expect(vault.amount).to.equal(oneETH);
      expect(vault.unlockTime).to.equal(unlockTime);
      expect(vault.withdrawn).to.equal(false);
    });

    it("Should revert if user already has a vault", async function () {
      const now = (await ethers.provider.getBlock("latest")).timestamp;
      const unlockTime = now + 60;

      await timeVault.connect(user).lock(unlockTime, { value: oneETH });
      await expect(
        timeVault.connect(user).lock(unlockTime + 60, { value: oneETH })
      ).to.be.revertedWith("Vault already exists");
    });
  });

  describe("Unlock", function () {
    it("Should revert if vault does not exist", async function () {
      await expect(timeVault.connect(user).unlock()).to.be.revertedWithCustomError(
        timeVault,
        "TimeVault_NothingToWithdraw"
      );
    });

    it("Should revert if already withdrawn", async function () {
      const now = (await ethers.provider.getBlock("latest")).timestamp;
      const unlockTime = now;

      await timeVault.connect(user).lock(unlockTime, { value: oneETH });
      await timeVault.connect(user).unlock();

      await expect(timeVault.connect(user).unlock()).to.be.revertedWithCustomError(
        timeVault,
        "TimeVault_AlreadyWithdrawn"
      );
    });

    it("Should revert if unlockTime not reached", async function () {
      const now = (await ethers.provider.getBlock("latest")).timestamp;
      const unlockTime = now + 60;

      await timeVault.connect(user).lock(unlockTime, { value: oneETH });

      await expect(timeVault.connect(user).unlock()).to.be.revertedWithCustomError(
        timeVault,
        "TimeVault_NotUnlockableYet"
      );
    });

    it("Should allow withdrawal after unlockTime", async function () {
      const now = (await ethers.provider.getBlock("latest")).timestamp;
      const unlockTime = now + 60;

      await timeVault.connect(user).lock(unlockTime, { value: oneETH });

      // Fast-forward time
      await ethers.provider.send("evm_increaseTime", [61]);
      await ethers.provider.send("evm_mine");

      await expect(timeVault.connect(user).unlock())
        .to.emit(timeVault, "Unlocked")
        .withArgs(user.address, oneETH);

      const vault = await timeVault.getVault(user.address);
      expect(vault.withdrawn).to.equal(true);
    });
  });
});
