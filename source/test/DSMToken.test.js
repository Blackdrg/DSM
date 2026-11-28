const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("DSMToken Contract Tests", function () {
  let dsmToken;
  let deployer, publicWallet, liquidityWallet, rewardsWallet, devWallet, treasuryWallet, user1, user2;

  const TOTAL_SUPPLY = ethers.parseUnits("1000000000", 18);
  const PUBLIC_ALLOC = ethers.parseUnits("450000000", 18);
  const LIQUIDITY_ALLOC = ethers.parseUnits("200000000", 18);
  const REWARDS_ALLOC = ethers.parseUnits("150000000", 18);
  const DEV_ALLOC = ethers.parseUnits("100000000", 18);
  const TREASURY_ALLOC = ethers.parseUnits("100000000", 18);

  beforeEach(async function () {
    [
      deployer,
      publicWallet,
      liquidityWallet,
      rewardsWallet,
      devWallet,
      treasuryWallet,
      user1,
      user2
    ] = await ethers.getSigners();

    const DSMToken = await ethers.getContractFactory("DSMToken");
    dsmToken = await DSMToken.deploy(
      publicWallet.address,
      liquidityWallet.address,
      rewardsWallet.address,
      devWallet.address,
      treasuryWallet.address
    );
    await dsmToken.waitForDeployment();
  });

  describe("Metadata & Supply Specifications", function () {
    it("SC-01: Should have correct token name", async function () {
      expect(await dsmToken.name()).to.equal("DSM Coin");
    });

    it("SC-02: Should have correct token symbol", async function () {
      expect(await dsmToken.symbol()).to.equal("DSM");
    });

    it("SC-03: Should have 18 decimals", async function () {
      expect(await dsmToken.decimals()).to.equal(18);
    });

    it("SC-04: Should have exactly 1,000,000,000 DSM total supply", async function () {
      expect(await dsmToken.totalSupply()).to.equal(TOTAL_SUPPLY);
    });
  });

  describe("Initial Allocation Verification", function () {
    it("SC-05: Public allocation should receive 450,000,000 DSM (45%)", async function () {
      expect(await dsmToken.balanceOf(publicWallet.address)).to.equal(PUBLIC_ALLOC);
    });

    it("SC-06: Liquidity allocation should receive 200,000,000 DSM (20%)", async function () {
      expect(await dsmToken.balanceOf(liquidityWallet.address)).to.equal(LIQUIDITY_ALLOC);
    });

    it("SC-07: Rewards allocation should receive 150,000,000 DSM (15%)", async function () {
      expect(await dsmToken.balanceOf(rewardsWallet.address)).to.equal(REWARDS_ALLOC);
    });

    it("SC-08: Development allocation should receive 100,000,000 DSM (10%)", async function () {
      expect(await dsmToken.balanceOf(devWallet.address)).to.equal(DEV_ALLOC);
    });

    it("SC-09: Treasury allocation should receive 100,000,000 DSM (10%)", async function () {
      expect(await dsmToken.balanceOf(treasuryWallet.address)).to.equal(TREASURY_ALLOC);
    });

    it("Deployer should hold 0 tokens (pure distributor to designated wallets)", async function () {
      expect(await dsmToken.balanceOf(deployer.address)).to.equal(0n);
    });

    it("Sum of all initial allocations must equal exact total supply", async function () {
      const sum = PUBLIC_ALLOC + LIQUIDITY_ALLOC + REWARDS_ALLOC + DEV_ALLOC + TREASURY_ALLOC;
      expect(sum).to.equal(TOTAL_SUPPLY);
    });
  });

  describe("Standard ERC-20 Operations", function () {
    it("SC-10: Standard transfer works and emits Transfer event", async function () {
      const transferAmount = ethers.parseUnits("1000", 18);
      await expect(dsmToken.connect(publicWallet).transfer(user1.address, transferAmount))
        .to.emit(dsmToken, "Transfer")
        .withArgs(publicWallet.address, user1.address, transferAmount);

      expect(await dsmToken.balanceOf(user1.address)).to.equal(transferAmount);
      expect(await dsmToken.balanceOf(publicWallet.address)).to.equal(PUBLIC_ALLOC - transferAmount);
    });

    it("Transfers exceeding balance fail with ERC20InsufficientBalance", async function () {
      const excessiveAmount = PUBLIC_ALLOC + 1n;
      await expect(
        dsmToken.connect(publicWallet).transfer(user1.address, excessiveAmount)
      ).to.be.revertedWithCustomError(dsmToken, "ERC20InsufficientBalance");
    });

    it("SC-11: Approval works and emits Approval event", async function () {
      const approveAmount = ethers.parseUnits("5000", 18);
      await expect(dsmToken.connect(publicWallet).approve(user1.address, approveAmount))
        .to.emit(dsmToken, "Approval")
        .withArgs(publicWallet.address, user1.address, approveAmount);

      expect(await dsmToken.allowance(publicWallet.address, user1.address)).to.equal(approveAmount);
    });

    it("SC-12: TransferFrom works within approved allowance and updates allowance", async function () {
      const approveAmount = ethers.parseUnits("5000", 18);
      const spendAmount = ethers.parseUnits("2000", 18);

      await dsmToken.connect(publicWallet).approve(user1.address, approveAmount);
      
      await expect(
        dsmToken.connect(user1).transferFrom(publicWallet.address, user2.address, spendAmount)
      )
        .to.emit(dsmToken, "Transfer")
        .withArgs(publicWallet.address, user2.address, spendAmount);

      expect(await dsmToken.balanceOf(user2.address)).to.equal(spendAmount);
      expect(await dsmToken.allowance(publicWallet.address, user1.address)).to.equal(approveAmount - spendAmount);
    });

    it("TransferFrom exceeding allowance fails with ERC20InsufficientAllowance", async function () {
      const approveAmount = ethers.parseUnits("1000", 18);
      await dsmToken.connect(publicWallet).approve(user1.address, approveAmount);

      await expect(
        dsmToken.connect(user1).transferFrom(publicWallet.address, user2.address, approveAmount + 1n)
      ).to.be.revertedWithCustomError(dsmToken, "ERC20InsufficientAllowance");
    });
  });

  describe("Constructor Input Validation & Revert Conditions", function () {
    it("SC-13: Zero address for any recipient rejects deployment", async function () {
      const DSMToken = await ethers.getContractFactory("DSMToken");
      const zeroAddr = ethers.ZeroAddress;

      await expect(
        DSMToken.deploy(zeroAddr, liquidityWallet.address, rewardsWallet.address, devWallet.address, treasuryWallet.address)
      ).to.be.revertedWithCustomError(dsmToken, "InvalidZeroAddress");

      await expect(
        DSMToken.deploy(publicWallet.address, zeroAddr, rewardsWallet.address, devWallet.address, treasuryWallet.address)
      ).to.be.revertedWithCustomError(dsmToken, "InvalidZeroAddress");

      await expect(
        DSMToken.deploy(publicWallet.address, liquidityWallet.address, zeroAddr, devWallet.address, treasuryWallet.address)
      ).to.be.revertedWithCustomError(dsmToken, "InvalidZeroAddress");

      await expect(
        DSMToken.deploy(publicWallet.address, liquidityWallet.address, rewardsWallet.address, zeroAddr, treasuryWallet.address)
      ).to.be.revertedWithCustomError(dsmToken, "InvalidZeroAddress");

      await expect(
        DSMToken.deploy(publicWallet.address, liquidityWallet.address, rewardsWallet.address, devWallet.address, zeroAddr)
      ).to.be.revertedWithCustomError(dsmToken, "InvalidZeroAddress");
    });

    it("SC-14: Duplicate recipient addresses reject deployment", async function () {
      const DSMToken = await ethers.getContractFactory("DSMToken");

      // Same address for public and liquidity
      await expect(
        DSMToken.deploy(publicWallet.address, publicWallet.address, rewardsWallet.address, devWallet.address, treasuryWallet.address)
      ).to.be.revertedWithCustomError(dsmToken, "DuplicateRecipientAddress");

      // Same address for dev and treasury
      await expect(
        DSMToken.deploy(publicWallet.address, liquidityWallet.address, rewardsWallet.address, devWallet.address, devWallet.address)
      ).to.be.revertedWithCustomError(dsmToken, "DuplicateRecipientAddress");
    });
  });

  describe("Security, Immutability & Privileges", function () {
    it("SC-15: Unauthorized additional minting is impossible (no mint function)", async function () {
      expect(dsmToken.mint).to.be.undefined;
      expect(dsmToken._mint).to.be.undefined;
    });

    it("SC-16: No unnecessary owner privileges (no owner / renounceOwnership / pause / blacklist)", async function () {
      expect(dsmToken.owner).to.be.undefined;
      expect(dsmToken.pause).to.be.undefined;
      expect(dsmToken.blacklist).to.be.undefined;
      expect(dsmToken.freeze).to.be.undefined;
    });
  });
});
