const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("DSMGold Security, Access Control & Invariants", function () {
  let token, reserve, issuer, redemption;
  let admin, issuerAccount, alice, bob, attacker;

  const gramsToTokens = (g) => ethers.parseUnits((g * 10).toString(), 18);

  beforeEach(async function () {
    [admin, issuerAccount, alice, bob, attacker] = await ethers.getSigners();

    const Token = await ethers.getContractFactory("DSMGoldToken");
    token = await Token.deploy();
    await token.waitForDeployment();

    const Reserve = await ethers.getContractFactory("DSMGoldReserve");
    reserve = await Reserve.deploy();
    await reserve.waitForDeployment();

    const Issuer = await ethers.getContractFactory("DSMGoldIssuer");
    issuer = await Issuer.deploy(await token.getAddress());
    await issuer.waitForDeployment();

    const Redemption = await ethers.getContractFactory("DSMGoldRedemption");
    redemption = await Redemption.deploy(await token.getAddress());
    await redemption.waitForDeployment();

    const MINTER_ROLE = await token.MINTER_ROLE();
    await token.grantRole(MINTER_ROLE, await issuer.getAddress());
    await token.grantRole(MINTER_ROLE, await redemption.getAddress());

    const ISSUER_ROLE = await issuer.ISSUER_ROLE();
    await issuer.grantRole(ISSUER_ROLE, issuerAccount.address);

    const REDEMPTION_ROLE = await redemption.REDEMPTION_ROLE();
    await redemption.grantRole(REDEMPTION_ROLE, alice.address);
  });

  it("Unauthorized accounts cannot mint DSMG or issue against reserves", async function () {
    await expect(token.connect(attacker).mint(attacker.address, gramsToTokens(10))).to.be.reverted;
    await reserve.addReserve(1, 100, "AuditorCo", "ipfs://r1");
    await issuer.updateVerifiedReserve(100);
    await expect(
      issuer.connect(attacker).issue(attacker.address, 10, 1, gramsToTokens(10))
    ).to.be.reverted;
  });

  it("Reserve attestations cannot be fabricated by unauthorized parties", async function () {
    await expect(
      reserve.connect(attacker).addReserve(99, 5000, "FakeAuditor", "ipfs://fake")
    ).to.be.reverted;
  });

  it("Issuer cannot exceed verified reserve ceiling across multiple issuances", async function () {
    await reserve.addReserve(1, 100, "AuditorCo", "ipfs://r1");
    await issuer.updateVerifiedReserve(100);

    await issuer.connect(issuerAccount).issue(alice.address, 60, 1, gramsToTokens(60));
    await expect(
      issuer.connect(issuerAccount).issue(bob.address, 41, 1, gramsToTokens(41))
    ).to.be.revertedWith("Exceeds verified reserve");

    expect(await issuer.totalMintedGrams()).to.equal(60n);
    expect(await issuer.totalMintedGrams()).to.be.lte(await issuer.totalVerifiedReserveGrams());
  });

  it("Role revocation prevents previously authorized issuer from minting", async function () {
    await reserve.addReserve(1, 200, "AuditorCo", "ipfs://r1");
    await issuer.updateVerifiedReserve(200);

    const ISSUER_ROLE = await issuer.ISSUER_ROLE();
    await issuer.revokeRole(ISSUER_ROLE, issuerAccount.address);

    await expect(
      issuer.connect(issuerAccount).issue(alice.address, 10, 1, gramsToTokens(10))
    ).to.be.reverted;
  });

  it("Emergency pause halts token minting, transfers, and reserve updates", async function () {
    await reserve.addReserve(1, 200, "AuditorCo", "ipfs://r1");
    await issuer.updateVerifiedReserve(200);
    await issuer.connect(issuerAccount).issue(alice.address, 20, 1, gramsToTokens(20));

    await token.pause();
    await expect(
      token.connect(alice).transfer(bob.address, gramsToTokens(5))
    ).to.be.reverted;
    await expect(
      issuer.connect(issuerAccount).issue(bob.address, 10, 1, gramsToTokens(10))
    ).to.be.reverted;

    await token.unpause();
    await token.connect(alice).transfer(bob.address, gramsToTokens(5));
    expect(await token.balanceOf(bob.address)).to.equal(gramsToTokens(5));

    await reserve.pause();
    await expect(reserve.addReserve(2, 100, "AuditorCo", "ipfs://r2")).to.be.reverted;
    await reserve.unpause();
    await reserve.addReserve(2, 100, "AuditorCo", "ipfs://r2");
  });

  it("Redemption cannot burn another user's tokens and duplicate/invalid processing is blocked", async function () {
    await reserve.addReserve(1, 200, "AuditorCo", "ipfs://r1");
    await issuer.updateVerifiedReserve(200);
    await issuer.connect(issuerAccount).issue(alice.address, 20, 1, gramsToTokens(20));

    // Bob does not have REDEMPTION_ROLE and cannot redeem Alice's tokens
    await expect(redemption.connect(bob).requestRedemption(gramsToTokens(5))).to.be.reverted;

    // Non-existent requestId cannot be marked processed
    await expect(redemption.markProcessed(999)).to.be.revertedWith("Invalid request");

    // Alice requests redemption of 50 DSMG (5g)
    await redemption.connect(alice).requestRedemption(gramsToTokens(5));
    expect(await token.balanceOf(alice.address)).to.equal(gramsToTokens(15));

    // Admin marks request 0 processed; duplicate processing reverts
    await redemption.markProcessed(0);
    await expect(redemption.markProcessed(0)).to.be.revertedWith("Not pending");
    await expect(redemption.markFailed(0, "late")).to.be.revertedWith("Not pending");
  });
});
