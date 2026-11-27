const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("DSMGovernance Contract Tests", function () {
  let dsmToken, dsmGov;
  let deployer, publicWallet, liquidityWallet, rewardsWallet, devWallet, treasuryWallet, voter1, voter2, smallHolder;

  beforeEach(async function () {
    [
      deployer,
      publicWallet,
      liquidityWallet,
      rewardsWallet,
      devWallet,
      treasuryWallet,
      voter1,
      voter2,
      smallHolder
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

    const DSMGovernance = await ethers.getContractFactory("DSMGovernance");
    dsmGov = await DSMGovernance.deploy(await dsmToken.getAddress());
    await dsmGov.waitForDeployment();

    // Distribute tokens:
    // voter1: 6M DSM (exceeds 5M quorum)
    await dsmToken.connect(publicWallet).transfer(voter1.address, ethers.parseUnits("6000000", 18));
    // voter2: 2M DSM
    await dsmToken.connect(publicWallet).transfer(voter2.address, ethers.parseUnits("2000000", 18));
    // smallHolder: 50,000 DSM (below 100k proposal threshold)
    await dsmToken.connect(publicWallet).transfer(smallHolder.address, ethers.parseUnits("50000", 18));
  });

  it("Should reject proposal creation from holder below threshold", async function () {
    await expect(
      dsmGov.connect(smallHolder).createProposal("Test Title", "Test Description")
    ).to.be.revertedWithCustomError(dsmGov, "BelowProposalThreshold");
  });

  it("Should allow eligible holder to create a proposal", async function () {
    const tx = await dsmGov.connect(voter1).createProposal("Fund Security Audit", "Allocate funds for audit");
    await expect(tx).to.emit(dsmGov, "ProposalCreated");

    const p = await dsmGov.proposals(1);
    expect(p.title).to.equal("Fund Security Audit");
    expect(p.proposer).to.equal(voter1.address);
    expect(await dsmGov.state(1)).to.equal(0n); // Active
  });

  it("Should cast weighted votes and prevent double voting", async function () {
    await dsmGov.connect(voter1).createProposal("Proposal 1", "Desc 1");

    // voter1 votes FOR (VoteType.For = 1)
    await expect(dsmGov.connect(voter1).castVote(1, 1))
      .to.emit(dsmGov, "VoteCast")
      .withArgs(voter1.address, 1, 1, ethers.parseUnits("6000000", 18));

    // Double voting reverted
    await expect(
      dsmGov.connect(voter1).castVote(1, 1)
    ).to.be.revertedWithCustomError(dsmGov, "AlreadyVoted");

    const p = await dsmGov.proposals(1);
    expect(p.forVotes).to.equal(ethers.parseUnits("6000000", 18));
  });

  it("Should defeat proposal if total votes fail to meet 5,000,000 DSM quorum", async function () {
    await dsmGov.connect(voter1).createProposal("Low Turnout Proposal", "Desc");
    // Only voter2 votes (2M votes < 5M Quorum)
    await dsmGov.connect(voter2).castVote(1, 1);

    // Fast-forward past 3-day duration
    await ethers.provider.send("evm_increaseTime", [3 * 86400 + 1]);
    await ethers.provider.send("evm_mine");

    expect(await dsmGov.state(1)).to.equal(2n); // Defeated (due to low quorum)
  });

  it("Should defeat proposal if majority votes AGAINST even when quorum is reached", async function () {
    await dsmGov.connect(voter1).createProposal("Controversial Proposal", "Desc");
    // voter1 votes AGAINST (VoteType.Against = 0) with 6M votes
    await dsmGov.connect(voter1).castVote(1, 0);
    // voter2 votes FOR with 2M votes
    await dsmGov.connect(voter2).castVote(1, 1);

    await ethers.provider.send("evm_increaseTime", [3 * 86400 + 1]);
    await ethers.provider.send("evm_mine");

    expect(await dsmGov.state(1)).to.equal(2n); // Defeated
  });

  it("Should reject execution of a defeated proposal", async function () {
    await dsmGov.connect(voter1).createProposal("Defeated Proposal", "Desc");
    await dsmGov.connect(voter1).castVote(1, 0); // Voted against

    await ethers.provider.send("evm_increaseTime", [3 * 86400 + 1]);
    await ethers.provider.send("evm_mine");

    await expect(dsmGov.executeProposal(1)).to.be.revertedWithCustomError(dsmGov, "ProposalNotPassed");
  });

  it("Should pass proposal if quorum reached and majority votes FOR after duration", async function () {
    await dsmGov.connect(voter1).createProposal("Proposal 1", "Desc 1");
    await dsmGov.connect(voter1).castVote(1, 1); // 6M votes For (Quorum is 5M)
    await dsmGov.connect(voter2).castVote(1, 0); // 2M votes Against

    // Fast-forward 3 days + 1 second
    await ethers.provider.send("evm_increaseTime", [3 * 86400 + 1]);
    await ethers.provider.send("evm_mine");

    expect(await dsmGov.state(1)).to.equal(1n); // Passed

    // Execute proposal
    await expect(dsmGov.executeProposal(1)).to.emit(dsmGov, "ProposalExecuted").withArgs(1);
    expect(await dsmGov.state(1)).to.equal(3n); // Executed

    // Cannot execute twice
    await expect(dsmGov.executeProposal(1)).to.be.revertedWithCustomError(dsmGov, "AlreadyExecuted");
  });

  it("Should reject empty proposal title and allow proposer to cancel active proposal", async function () {
    await expect(
      dsmGov.connect(voter1).createProposal("", "Valid description")
    ).to.be.revertedWithCustomError(dsmGov, "InvalidProposalInput");

    await dsmGov.connect(voter1).createProposal("Cancelable Proposal", "Desc");
    await expect(
      dsmGov.connect(voter2).cancelProposal(1)
    ).to.be.revertedWithCustomError(dsmGov, "OnlyProposer");

    await expect(dsmGov.connect(voter1).cancelProposal(1))
      .to.emit(dsmGov, "ProposalCanceled")
      .withArgs(1);

    expect(await dsmGov.state(1)).to.equal(4n); // Canceled
    await expect(
      dsmGov.connect(voter1).castVote(1, 1)
    ).to.be.revertedWithCustomError(dsmGov, "AlreadyCanceled");
  });

  it("Should treat tie votes as defeated", async function () {
    // Give voter2 4M more so voter1 and voter2 both have 6M
    await dsmToken.connect(publicWallet).transfer(voter2.address, ethers.parseUnits("4000000", 18));
    await dsmGov.connect(voter1).createProposal("Tie Proposal", "Desc");

    await dsmGov.connect(voter1).castVote(1, 1); // 6M For
    await dsmGov.connect(voter2).castVote(1, 0); // 6M Against

    await ethers.provider.send("evm_increaseTime", [3 * 86400 + 1]);
    await ethers.provider.send("evm_mine");

    expect(await dsmGov.state(1)).to.equal(2n); // Defeated
  });
});
