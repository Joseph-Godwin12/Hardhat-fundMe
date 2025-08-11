const { buildModule } = require("@nomicfoundation/hardhat-ignition/modules");

module.exports = buildModule("FundMeModule", (m) => {
  // Replace with the correct price feed for your network
  const priceFeedAddress = "0x694AA1769357215DE4FAC081bf1f309aDC325306"; 

  const fundMe = m.contract("FundMe", [priceFeedAddress]);

  return { fundMe };
});
//npx hardhat ignition deploy ignition/modules/FundMe.js
