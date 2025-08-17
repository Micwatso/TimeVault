require("@nomicfoundation/hardhat-toolbox");

module.exports = {
  solidity: "0.8.20",
  networks: {
    hardhat: {}, // Local in-memory network
    localhost: {
      url: "http://127.0.0.1:8545", // For scripts or frontend connection
    },
  },
};
