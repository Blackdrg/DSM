const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("DSMRewards Contract Tests", function () {
  let dsmToken, dsmRewards;
  let deployer, publicWallet, liquidityWallet, rewardsWallet, devWallet, treasuryWallet, user1, user2, user3;

  const REWARD_AMOUNT = ethers.parseUnits("500", 18);

  beforeEach(async function () {
    [
      deployer,
      publicWallet,
      liquidityWallet,
      rewardsWallet,
      devWallet,
      treasuryWallet,
      user1,
      user2,
      user3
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

    // Fund DSMRewards with 50,000 DSM from rewardsWallet
    const fundAmount = ethers.parseUnits("50000", 18);
    await dsmToken.connect(rewardsWallet).transfer(await dsmRewards.getAddress(), fundAmount);
  });

  it("Should create a campaign successfully", async function () {
    const tx = await dsmRewards.createCampaign("Meme Contest #1", REWARD_AMOUNT, 10, 86400);
    await expect(tx).to.emit(dsmRewards, "CampaignCreated");

    const camp = await dsmRewards.campaigns(1);
    expect(camp.title).to.equal("Meme Contest #1");
    expect(camp.rewardPerClaim).to.equal(REWARD_AMOUNT);
    expect(camp.maxClaims).to.equal(10n);
    expect(camp.active).to.be.true;
  });

  it("Non-admin cannot create campaign or recover tokens", async function () {
    await expect(
      dsmRewards.connect(user1).createCampaign("Unauthorized", REWARD_AMOUNT, 10, 86400)
    ).to.be.revertedWithCustomError(dsmRewards, "OnlyAdmin");

    await expect(
      dsmRewards.connect(user1).recoverRemainingTokens(user1.address)
    ).to.be.revertedWithCustomError(dsmRewards, "OnlyAdmin");
  });

  it("Should whitelist recipients and permit legitimate claims", async function () {
    await dsmRewards.createCampaign("Meme Contest #1", REWARD_AMOUNT, 10, 86400);
    await dsmRewards.whitelistRecipients(1, [user1.address, user2.address]);

    // user1 claims
    await expect(dsmRewards.connect(user1).claimReward(1))
      .to.emit(dsmRewards, "RewardClaimed")
      .withArgs(1, user1.address, REWARD_AMOUNT);

    expect(await dsmToken.balanceOf(user1.address)).to.equal(REWARD_AMOUNT);
  });

  it("Should prevent duplicate claims", async function () {
    await dsmRewards.createCampaign("Meme Contest #1", REWARD_AMOUNT, 10, 86400);
    await dsmRewards.whitelistRecipients(1, [user1.address]);

    await dsmRewards.connect(user1).claimReward(1);

    await expect(
      dsmRewards.connect(user1).claimReward(1)
    ).to.be.revertedWithCustomError(dsmRewards, "AlreadyClaimed");
  });

  it("Should reject claims from non-whitelisted addresses", async function () {
    await dsmRewards.createCampaign("Meme Contest #1", REWARD_AMOUNT, 10, 86400);
    await expect(
      dsmRewards.connect(user3).claimReward(1)
    ).to.be.revertedWithCustomError(dsmRewards, "NotWhitelisted");
  });

  it("Should reject claims if campaign is deactivated by admin", async function () {
    await dsmRewards.createCampaign("Contest", REWARD_AMOUNT, 10, 86400);
    await dsmRewards.whitelistRecipients(1, [user1.address]);

    // Deactivate
    await dsmRewards.setCampaignStatus(1, false);

    await expect(
      dsmRewards.connect(user1).claimReward(1)
    ).to.be.revertedWithCustomError(dsmRewards, "CampaignNotActive");
  });

  it("Should reject claims once campaign deadline has passed", async function () {
    // 1-hour duration
    await dsmRewards.createCampaign("Flash Drop", REWARD_AMOUNT, 10, 3600);
    await dsmRewards.whitelistRecipients(1, [user1.address]);

    // Fast-forward 2 hours
    await ethers.provider.send("evm_increaseTime", [7200]);
    await ethers.provider.send("evm_mine");

    await expect(
      dsmRewards.connect(user1).claimReward(1)
    ).to.be.revertedWithCustomError(dsmRewards, "CampaignExpired");
  });

  it("Should respect max claims limit", async function () {
    // 1 max claim
    await dsmRewards.createCampaign("VIP Drop", REWARD_AMOUNT, 1, 86400);
    await dsmRewards.whitelistRecipients(1, [user1.address, user2.address]);

    await dsmRewards.connect(user1).claimReward(1);

    await expect(
      dsmRewards.connect(user2).claimReward(1)
    ).to.be.revertedWithCustomError(dsmRewards, "CampaignExhausted");
  });

  it("Admin can recover unreserved tokens safely without draining active campaigns", async function () {
    // Reserve 5,000 DSM (10 * 500) in campaign 1
    await dsmRewards.createCampaign("Reserved Campaign", REWARD_AMOUNT, 10, 86400);
    const reserved = REWARD_AMOUNT * 10n;
    const contractBal = await dsmToken.balanceOf(await dsmRewards.getAddress());
    const expectedRecoverable = contractBal - reserved;

    const balanceBefore = await dsmToken.balanceOf(deployer.address);
    await dsmRewards.recoverRemainingTokens(deployer.address);
    const balanceAfter = await dsmToken.balanceOf(deployer.address);

    expect(balanceAfter - balanceBefore).to.equal(expectedRecoverable);
    expect(await dsmToken.balanceOf(await dsmRewards.getAddress())).to.equal(reserved);

    // Close campaign and recover remaining reserve
    await dsmRewards.closeCampaign(1);
    await dsmRewards.recoverRemainingTokens(deployer.address);
    expect(await dsmToken.balanceOf(await dsmRewards.getAddress())).to.equal(0n);
  });

  it("Should reject over-committed campaigns and zero-address whitelists", async function () {
    // Contract has 50,000 DSM; 200 * 500 = 100,000 DSM should revert
    await expect(
      dsmRewards.createCampaign("Overfunded", REWARD_AMOUNT, 200, 86400)
    ).to.be.revertedWithCustomError(dsmRewards, "InsufficientContractBalance");

    await dsmRewards.createCampaign("Valid", REWARD_AMOUNT, 10, 86400);
    await expect(
      dsmRewards.whitelistRecipients(1, [ethers.ZeroAddress])
    ).to.be.revertedWithCustomError(dsmRewards, "InvalidParameters");
  });
});
