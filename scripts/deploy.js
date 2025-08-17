const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying TimeVault with account:", deployer.address);

  const TimeVault = await ethers.getContractFactory("TimeVault");
  const timeVault = await TimeVault.deploy();

  console.log("TimeVault deployed to:", timeVault.target); // Ethers v6 uses .target instead of .address
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });