const {
  time,
  loadFixture,
} = require("@nomicfoundation/hardhat-toolbox/network-helpers");
const { anyValue } = require("@nomicfoundation/hardhat-chai-matchers/withArgs");
const { expect } = require("chai");

describe("FundMe", function () {
  let fundMe;
  let mockV3Aggregator;
  let deployer;
  const sendValue = ethers.parseEther("1");

  beforeEach(async function() {
    [deployer] = await ethers.getSigners();
    const mockV3AggregatorFactory = await ethers.getContractFactory("MockV3Aggregator");
    mockV3Aggregator = await mockV3AggregatorFactory.deploy(8, 2000e8);
   
    const fundMe = await ethers.getContractFactory("FundMe");
    fundMe = await fundMe.deploy(mockV3Aggregator.target);

    it("Allowing funds and update mapping", async function() {
      await fundMe.fund({ value: sendValue });
      const response = await fundMe.getAddressToAmountFunded(deployer.target);
      expect(response).to.equal(sendValue);
    })

    it("rejects if ethers is to low", async function() {
      await expect(fundMe.fund()).to.be.revertedWithCustomError(fundMe, "You need more ETH!");
    })

    it("only owner can withdraw", async function() {
      const [_, attacker] = await ethers.getSigners();
      await fundMe.fund({ value: sendValue });
      await expect(fundMe.connect(attacker).withdraw()).to.be.revertedWithCustomError(fundMe, "FundMe__NotOwner");
    })

    it("withdraws transfer balance to owner", async function() {
      await fundMe.fund({ value: sendValue });
      const startingOwnerBalance = await ethers.provider.getBalance(deployer.target);
      const tx = await fundMe.withdraw();
      const receipt = await tx.wait();
      const gasUsed = receipt.gasUsed * receipt.gasPrice;
      const endingOwnerBalance = await ethers.provider.getBalance(deployer.target);
      expect(endingOwnerBalance).to.equal(startingOwnerBalance.add(sendValue).sub(gasUsed));
    })
  })
})