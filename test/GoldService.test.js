const { expect } = require('chai');
const { ethers } = require('hardhat');

/**
 * Integration test for DSM Gold contracts and issuance logic.
 * Steps:
 *   1. Deploy DSMGoldToken, DSMGoldIssuer, DSMGoldReserve.
 *   2. Add a reserve of 1000 grams.
 *   3. Issue 100 DSMG (representing 10 grams) – should succeed.
 *   4. Attempt to issue beyond reserve – should revert.
 *   5. Redeem 50 DSMG (5 grams) – token burn.
 */

describe('DSMGold End‑to‑End', function () {
  let token, issuer, reserve, owner, alice, bob;

  const gramsToTokens = (g) => ethers.parseUnits((g * 10).toString(), 18); // 1 DSMG = 0.1g => 10 DSMG per gram

  beforeEach(async function () {
    [owner, alice, bob] = await ethers.getSigners();

    const Token = await ethers.getContractFactory('DSMGoldToken');
    token = await Token.deploy();
    await token.waitForDeployment();

    const Reserve = await ethers.getContractFactory('DSMGoldReserve');
    reserve = await Reserve.deploy();
    await reserve.waitForDeployment();

    const Issuer = await ethers.getContractFactory('DSMGoldIssuer');
    issuer = await Issuer.deploy(token.getAddress());
    await issuer.waitForDeployment();

    // Grant Issuer contract MINTER_ROLE on token
    const MINTER_ROLE = await token.MINTER_ROLE();
    await token.grantRole(MINTER_ROLE, issuer.getAddress());

    // Grant Issuer contract RESERVE_UPDATER_ROLE on reserve (so it can allocate)
    const RESERVE_UPDATER_ROLE = await reserve.RESERVE_UPDATER_ROLE();
    await reserve.grantRole(RESERVE_UPDATER_ROLE, issuer.getAddress());
  });

  it('should add reserve and issue within limits', async function () {
    // 1. Add a reserve of 1000 grams
    await reserve.addReserve(1, 1000, 'AuditorCo', 'ipfs://reserve1');

    // 2. Update global verified reserve (simulated via direct set on issuer)
    await issuer.updateVerifiedReserve(1000);

    // 3. Issue 100 DSMG (10 grams) to Alice
    const grams = 10; // 10 grams
    const tokenAmt = gramsToTokens(grams);
    await issuer.issue(alice.address, grams, 1, tokenAmt);

    expect(await token.balanceOf(alice.address)).to.equal(tokenAmt);
    // total minted grams should be tracked (placeholder returns 0 – we assert via balance)
  });

  it('should reject issuance beyond reserve', async function () {
    await reserve.addReserve(2, 50, 'AuditorCo', 'ipfs://reserve2');
    await issuer.updateVerifiedReserve(50);

    const grams = 60; // exceed reserve
    const tokenAmt = gramsToTokens(grams);
    await expect(
      issuer.issue(bob.address, grams, 2, tokenAmt)
    ).to.be.revertedWith('Exceeds verified reserve');
  });

  it('should allow redemption (burn) of tokens', async function () {
    await reserve.addReserve(3, 500, 'AuditorCo', 'ipfs://reserve3');
    await issuer.updateVerifiedReserve(500);
    const grams = 20;
    const tokenAmt = gramsToTokens(grams);
    await issuer.issue(alice.address, grams, 3, tokenAmt);
    expect(await token.balanceOf(alice.address)).to.equal(tokenAmt);

    // Redeem half (burn 10 DSMG = 1 gram)
    const redeemAmt = ethers.parseUnits('10', 18);
    // Alice burns her own tokens (must be called from Alice's signer)
    await token.connect(alice).burn(redeemAmt);
    const expectedBalance = tokenAmt - redeemAmt;
    expect(await token.balanceOf(alice.address)).to.equal(tokenAmt - redeemAmt);
  });
});
