const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("DSMTimelock Contract Tests", function () {
  let dsmToken, timelock;
  let deployer, publicWallet, liquidityWallet, rewardsWallet, devWallet, treasuryWallet, beneficiary1, beneficiary2;

  const LOCK_AMOUNT_1 = ethers.parseUnits("10000000", 18); // 10M DSM
  const LOCK_AMOUNT_2 = ethers.parseUnits("5000000", 18);  // 5M DSM

  beforeEach(async function () {
    [
      deployer,
      publicWallet,
      liquidityWallet,
      rewardsWallet,
      devWallet,
      treasuryWallet,
      beneficiary1,
      beneficiary2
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

    const DSMTimelock = await ethers.getContractFactory("DSMTimelock");
    timelock = await DSMTimelock.deploy(await dsmToken.getAddress());
    await timelock.waitForDeployment();

    // Fund deployer with tokens and approve timelock
    const totalToLock = LOCK_AMOUNT_1 + LOCK_AMOUNT_2;
    await dsmToken.connect(treasuryWallet).transfer(deployer.address, totalToLock);
    await dsmToken.connect(deployer).approve(await timelock.getAddress(), totalToLock);
  });

  it("Should create multiple time-lock schedules with distinct release dates", async function () {
    const latestBlock = await ethers.provider.getBlock("latest");
    const releaseTime1 = latestBlock.timestamp + 30 * 86400; // 30 days
    const releaseTime2 = latestBlock.timestamp + 60 * 86400; // 60 days

    await timelock.createLock(beneficiary1.address, LOCK_AMOUNT_1, releaseTime1);
    await timelock.createLock(beneficiary2.address, LOCK_AMOUNT_2, releaseTime2);

    expect(await timelock.lockCount()).to.equal(2n);

    const lock1 = await timelock.locks(1);
    expect(lock1.beneficiary).to.equal(beneficiary1.address);
    expect(lock1.amount).to.equal(LOCK_AMOUNT_1);

    const lock2 = await timelock.locks(2);
    expect(lock2.beneficiary).to.equal(beneficiary2.address);
    expect(lock2.amount).to.equal(LOCK_AMOUNT_2);
  });

  it("Should reject creating lock with past release time or zero amount", async function () {
    const latestBlock = await ethers.provider.getBlock("latest");

    // Past timestamp
    await expect(
      timelock.createLock(beneficiary1.address, LOCK_AMOUNT_1, latestBlock.timestamp - 10)
    ).to.be.revertedWithCustomError(timelock, "ReleaseTimeInPast");

    // Zero amount
    await expect(
      timelock.createLock(beneficiary1.address, 0n, latestBlock.timestamp + 1000)
    ).to.be.revertedWithCustomError(timelock, "ZeroAmount");

    // Zero address beneficiary
    await expect(
      timelock.createLock(ethers.ZeroAddress, LOCK_AMOUNT_1, latestBlock.timestamp + 1000)
    ).to.be.revertedWithCustomError(timelock, "InvalidBeneficiary");
  });

  it("Non-owner cannot create a lock schedule", async function () {
    const latestBlock = await ethers.provider.getBlock("latest");
    await expect(
      timelock.connect(beneficiary1).createLock(beneficiary1.address, LOCK_AMOUNT_1, latestBlock.timestamp + 1000)
    ).to.be.revertedWithCustomError(timelock, "OnlyOwner");
  });

  it("Should reject release before the unlock deadline", async function () {
    const latestBlock = await ethers.provider.getBlock("latest");
    const releaseTime = latestBlock.timestamp + 30 * 86400;

    await timelock.createLock(beneficiary1.address, LOCK_AMOUNT_1, releaseTime);

    await expect(timelock.connect(beneficiary1).release(1)).to.be.revertedWithCustomError(timelock, "LockNotExpired");
  });

  it("Should reject release by non-beneficiary or for invalid lockId", async function () {
    const latestBlock = await ethers.provider.getBlock("latest");
    const releaseTime = latestBlock.timestamp + 30 * 86400;

    await timelock.createLock(beneficiary1.address, LOCK_AMOUNT_1, releaseTime);
    await ethers.provider.send("evm_increaseTime", [30 * 86400 + 10]);
    await ethers.provider.send("evm_mine");

    await expect(timelock.connect(beneficiary2).release(1)).to.be.revertedWithCustomError(timelock, "OnlyBeneficiary");
    await expect(timelock.connect(beneficiary1).release(0)).to.be.revertedWithCustomError(timelock, "InvalidLockId");
    await expect(timelock.connect(beneficiary1).release(999)).to.be.revertedWithCustomError(timelock, "InvalidLockId");
  });

  it("Should release tokens after deadline and prevent double release", async function () {
    const latestBlock = await ethers.provider.getBlock("latest");
    const releaseTime = latestBlock.timestamp + 30 * 86400;

    await timelock.createLock(beneficiary1.address, LOCK_AMOUNT_1, releaseTime);

    // Fast-forward past 30 days
    await ethers.provider.send("evm_increaseTime", [30 * 86400 + 10]);
    await ethers.provider.send("evm_mine");

    const balBefore = await dsmToken.balanceOf(beneficiary1.address);
    await timelock.connect(beneficiary1).release(1);
    const balAfter = await dsmToken.balanceOf(beneficiary1.address);

    expect(balAfter - balBefore).to.equal(LOCK_AMOUNT_1);

    // Second release attempt must fail
    await expect(timelock.connect(beneficiary1).release(1)).to.be.revertedWithCustomError(timelock, "AlreadyReleased");
  });
});
