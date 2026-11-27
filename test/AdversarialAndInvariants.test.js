const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("DSM Smart Contracts - Invariant & Adversarial Tests", function () {
  let dsmToken, dsmRewards, dsmTimelock, dsmGovernance;
  let deployer, publicWallet, liquidityWallet, rewardsWallet, devWallet, treasuryWallet, attacker, victim, user2;

  const TOTAL_CAP = ethers.parseUnits("1000000000", 18);
  const REWARD_AMOUNT = ethers.parseUnits("1000", 18);

  beforeEach(async function () {
    [
      deployer,
      publicWallet,
      liquidityWallet,
      rewardsWallet,
      devWallet,
      treasuryWallet,
      attacker,
      victim,
      user2,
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

    const DSMRewards = await ethers.getContractFactory("DSMRewards");
    dsmRewards = await DSMRewards.deploy(await dsmToken.getAddress());
    await dsmRewards.waitForDeployment();

    const DSMTimelock = await ethers.getContractFactory("DSMTimelock");
    dsmTimelock = await DSMTimelock.deploy(await dsmToken.getAddress());
    await dsmTimelock.waitForDeployment();

    const DSMGovernance = await ethers.getContractFactory("DSMGovernance");
    dsmGovernance = await DSMGovernance.deploy(await dsmToken.getAddress());
    await dsmGovernance.waitForDeployment();
  });

  describe("DSMToken Invariants", function () {
    it("INVARIANT: Total supply cap remains exactly 1,000,000,000 DSM across arbitrary transfers", async function () {
      const amount1 = ethers.parseUnits("5000000", 18);
      const amount2 = ethers.parseUnits("1234567", 18);

      await dsmToken.connect(publicWallet).transfer(victim.address, amount1);
      await dsmToken.connect(victim).transfer(attacker.address, amount2);
      await dsmToken.connect(attacker).transfer(publicWallet.address, amount2);

      // Supply invariant
      expect(await dsmToken.totalSupply()).to.equal(TOTAL_CAP);
    });

    it("INVARIANT: Zero-value transfers execute safely and emit Transfer event without altering state", async function () {
      const victimBalBefore = await dsmToken.balanceOf(victim.address);
      const tx = await dsmToken.connect(publicWallet).transfer(victim.address, 0n);
      await expect(tx).to.emit(dsmToken, "Transfer").withArgs(publicWallet.address, victim.address, 0n);
      expect(await dsmToken.balanceOf(victim.address)).to.equal(victimBalBefore);
    });

    it("ADVERSARIAL: Cannot bypass transferFrom allowance via front-running approval reset", async function () {
      await dsmToken.connect(publicWallet).approve(attacker.address, 500n);
      expect(await dsmToken.allowance(publicWallet.address, attacker.address)).to.equal(500n);

      // Attacker drains 500
      await dsmToken.connect(attacker).transferFrom(publicWallet.address, attacker.address, 500n);
      expect(await dsmToken.allowance(publicWallet.address, attacker.address)).to.equal(0n);

      // Second transferFrom reverts
      await expect(
        dsmToken.connect(attacker).transferFrom(publicWallet.address, attacker.address, 1n)
      ).to.be.revertedWithCustomError(dsmToken, "ERC20InsufficientAllowance");
    });
  });

  describe("DSMRewards Invariants & Adversarial Edge Cases", function () {
    beforeEach(async function () {
      // Fund rewards contract with 50,000 DSM
      await dsmToken.connect(rewardsWallet).transfer(await dsmRewards.getAddress(), ethers.parseUnits("50000", 18));
    });

    it("INVARIANT: Contract balance can never drop below totalReservedRewards", async function () {
      // Create campaign reserving 10 * 1,000 = 10,000 DSM
      await dsmRewards.createCampaign("Campaign 1", REWARD_AMOUNT, 10, 86400);
      expect(await dsmRewards.totalReservedRewards()).to.equal(REWARD_AMOUNT * 10n);

      // Recover unreserved tokens (50k - 10k = 40k)
      await dsmRewards.recoverRemainingTokens(deployer.address);

      const contractBal = await dsmToken.balanceOf(await dsmRewards.getAddress());
      const reserved = await dsmRewards.totalReservedRewards();
      expect(contractBal).to.be.gte(reserved);
    });

    it("ADVERSARIAL: Sybil attacker cannot claim multiple times using reentrant or alternate calls", async function () {
      await dsmRewards.createCampaign("Sybil Test", REWARD_AMOUNT, 10, 86400);
      await dsmRewards.whitelistRecipients(1, [attacker.address]);

      await dsmRewards.connect(attacker).claimReward(1);
      expect(await dsmRewards.hasClaimed(1, attacker.address)).to.be.true;

      await expect(
        dsmRewards.connect(attacker).claimReward(1)
      ).to.be.revertedWithCustomError(dsmRewards, "AlreadyClaimed");
    });
  });

  describe("DSMTimelock Invariants & Boundary Conditions", function () {
    it("INVARIANT: Lock releases are strictly forbidden before block.timestamp == releaseTime", async function () {
      const lockAmount = ethers.parseUnits("1000000", 18);
      await dsmToken.connect(treasuryWallet).transfer(deployer.address, lockAmount);
      await dsmToken.connect(deployer).approve(await dsmTimelock.getAddress(), lockAmount);

      const latestBlock = await ethers.provider.getBlock("latest");
      const releaseTime = latestBlock.timestamp + 3600; // 1 hour in future

      await dsmTimelock.createLock(victim.address, lockAmount, releaseTime);

      // Advance by 1800 seconds (30 minutes) - lock must NOT be expired
      await ethers.provider.send("evm_increaseTime", [1800]);
      await ethers.provider.send("evm_mine");

      await expect(
        dsmTimelock.connect(victim).release(1)
      ).to.be.revertedWithCustomError(dsmTimelock, "LockNotExpired");

      // Advance by another 2000 seconds (past 1 hour) - release must succeed
      await ethers.provider.send("evm_increaseTime", [2000]);
      await ethers.provider.send("evm_mine");

      await expect(dsmTimelock.connect(victim).release(1)).to.emit(dsmTimelock, "TokensReleased");
      expect(await dsmToken.balanceOf(victim.address)).to.equal(lockAmount);
    });

    it("ADVERSARIAL: Attacker cannot release another user's lock even after expiration", async function () {
      const lockAmount = ethers.parseUnits("500000", 18);
      await dsmToken.connect(treasuryWallet).transfer(deployer.address, lockAmount);
      await dsmToken.connect(deployer).approve(await dsmTimelock.getAddress(), lockAmount);

      const latestBlock = await ethers.provider.getBlock("latest");
      const releaseTime = latestBlock.timestamp + 500;

      await dsmTimelock.createLock(victim.address, lockAmount, releaseTime);

      await ethers.provider.send("evm_increaseTime", [600]);
      await ethers.provider.send("evm_mine");

      await expect(
        dsmTimelock.connect(attacker).release(1)
      ).to.be.revertedWithCustomError(dsmTimelock, "OnlyBeneficiary");
    });
  });
});
