const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("TimeVault (ETH-only version)", function () {
  let timeVault;
  let owner, alice, bob;

  beforeEach(async () => {
    [owner, alice, bob] = await ethers.getSigners();

    const TimeVault = await ethers.getContractFactory("TimeVault");
    timeVault = await TimeVault.deploy();
  });

  it("should allow a user to lock ETH with a future unlock time", async () => {
    const unlockTime = (await ethers.provider.getBlock("latest")).timestamp + 3600; // 1 hour later
    const tx = await timeVault.connect(alice).lock(unlockTime, { value: ethers.parseEther("1") });

    const vault = await timeVault.getVault(alice.address);
    expect(vault.amount).to.equal(ethers.parseEther("1"));
    expect(vault.unlockTime).to.equal(unlockTime);
    expect(vault.withdrawn).to.be.false;

    await expect(tx)
      .to.emit(timeVault, "Locked")
      .withArgs(alice.address, ethers.parseEther("1"), unlockTime);
  });
});
