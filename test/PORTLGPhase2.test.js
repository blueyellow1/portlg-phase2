const { expect } = require("chai");
const { ethers } = require("hardhat");
const { loadFixture } = require("@nomicfoundation/hardhat-toolbox/network-helpers");

describe("PORTLGPhase2", function () {
  const e = ethers.parseEther;
  async function deploy() {
    const [owner, alice, bob] = await ethers.getSigners();
    const token = await ethers.deployContract("MockPOT");
    const price=e("10"), reward=e("0.1");
    const app=await ethers.deployContract("PORTLGPhase2",[await token.getAddress(),price,reward]);
    await token.mint(alice.address,e("1000"));
    await token.mint(owner.address,e("1000"));
    await token.connect(alice).approve(await app.getAddress(),ethers.MaxUint256);
    await token.connect(owner).transfer(await app.getAddress(),e("100"));
    return {owner,alice,bob,token,app,price,reward};
  }
  async function active(){const f=await deploy();await f.app.connect(f.alice).subscribe();return f;}
  it("sets owner and configured token and price",async()=>{const f=await loadFixture(deploy);expect(await f.app.owner()).eq(f.owner.address);expect(await f.app.potToken()).eq(await f.token.getAddress());expect(await f.app.subscriptionPrice()).eq(f.price);});
  it("takes POT and grants 1,000 credits",async()=>{const f=await loadFixture(deploy);await expect(f.app.connect(f.alice).subscribe()).to.emit(f.app,"Subscribed").withArgs(f.alice.address,f.price,1000);const s=await f.app.accountStatus(f.alice.address);expect(s.subscribed).eq(true);expect(s.credits).eq(1000);});
  it("rejects subscription without POT allowance",async()=>{const f=await loadFixture(deploy);await f.token.connect(f.alice).approve(await f.app.getAddress(),0);await expect(f.app.connect(f.alice).subscribe()).to.be.reverted;});
  it("requires subscription for protected action",async()=>{const f=await loadFixture(deploy);await expect(f.app.connect(f.alice).protectedAction()).to.be.revertedWith("Subscription required");});
  it("consumes one credit and accrues reward",async()=>{const f=await loadFixture(active);await expect(f.app.connect(f.alice).protectedAction()).to.emit(f.app,"ProtectedActionExecuted").withArgs(f.alice.address,999,f.reward);const s=await f.app.accountStatus(f.alice.address);expect(s.credits).eq(999);expect(s.pendingRewards).eq(f.reward);});
  it("locks action at exactly 200 credits",async()=>{const f=await loadFixture(active);for(let i=0;i<800;i++) await f.app.connect(f.alice).protectedAction();expect((await f.app.accountStatus(f.alice.address)).credits).eq(200);await expect(f.app.connect(f.alice).protectedAction()).to.be.revertedWith("Top up required");});
  it("allows owner top-up after threshold",async()=>{const f=await loadFixture(active);for(let i=0;i<800;i++) await f.app.connect(f.alice).protectedAction();await expect(f.app.authorizeCreditTopUp(f.alice.address,500)).to.emit(f.app,"CreditsToppedUp").withArgs(f.alice.address,500,f.owner.address);expect((await f.app.accountStatus(f.alice.address)).credits).eq(700);});
  it("rejects unauthorized and premature top-ups",async()=>{const f=await loadFixture(active);await expect(f.app.connect(f.bob).authorizeCreditTopUp(f.alice.address,100)).to.be.revertedWith("Not owner");await expect(f.app.authorizeCreditTopUp(f.alice.address,100)).to.be.revertedWith("Top up not needed");});
  it("renews with POT at the credit threshold",async()=>{const f=await loadFixture(active);for(let i=0;i<800;i++) await f.app.connect(f.alice).protectedAction();await expect(f.app.connect(f.alice).renewSubscription()).to.emit(f.app,"SubscriptionRenewed").withArgs(f.alice.address,f.price,1000);expect((await f.app.accountStatus(f.alice.address)).credits).eq(1000);});
  it("claims rewards from funded contract balance",async()=>{const f=await loadFixture(active);await f.app.connect(f.alice).protectedAction();const before=await f.token.balanceOf(f.alice.address);await expect(f.app.connect(f.alice).getPotRewards()).to.emit(f.app,"RewardsClaimed").withArgs(f.alice.address,f.reward);expect(await f.token.balanceOf(f.alice.address)).eq(before+f.reward);});
  it("rejects claim with no pending rewards",async()=>{const f=await loadFixture(active);await expect(f.app.connect(f.alice).getPotRewards()).to.be.revertedWith("No rewards");});
  it("pause blocks actions and unpause restores them",async()=>{const f=await loadFixture(active);await f.app.pause();await expect(f.app.connect(f.alice).protectedAction()).to.be.revertedWith("PORTLG paused");await f.app.unpause();await expect(f.app.connect(f.alice).protectedAction()).to.emit(f.app,"ProtectedActionExecuted");});
  it("restricts pause and configuration to owner",async()=>{const f=await loadFixture(deploy);await expect(f.app.connect(f.alice).pause()).to.be.revertedWith("Not owner");await expect(f.app.connect(f.alice).setSubscriptionPrice(1)).to.be.revertedWith("Not owner");});
  it("updates subscription price and reward",async()=>{const f=await loadFixture(deploy);await f.app.setSubscriptionPrice(e("12"));await f.app.setRewardPerAction(e("0.2"));expect(await f.app.subscriptionPrice()).eq(e("12"));expect(await f.app.rewardPerAction()).eq(e("0.2"));});
  it("exposes PortalDOT bridge URL",async()=>{const f=await loadFixture(deploy);expect(await f.app.bridgeUrl()).eq("https://bridge.portaldot.dev/");});
  it("transfers ownership",async()=>{const f=await loadFixture(deploy);await f.app.transferOwnership(f.alice.address);expect(await f.app.owner()).eq(f.alice.address);await expect(f.app.pause()).to.be.revertedWith("Not owner");await f.app.connect(f.alice).pause();});

  describe("edge cases and guards", function () {
    it("rejects a second subscription from the same account", async () => {
      const f = await loadFixture(active);
      await expect(f.app.connect(f.alice).subscribe()).to.be.revertedWith("Already subscribed");
    });
    it("rejects renewal while more than 200 credits remain", async () => {
      const f = await loadFixture(active);
      await expect(f.app.connect(f.alice).renewSubscription()).to.be.revertedWith("Credits remain");
    });
    it("rejects renewal from an account that never subscribed", async () => {
      const f = await loadFixture(deploy);
      await expect(f.app.connect(f.bob).renewSubscription()).to.be.revertedWith("Not subscribed");
    });
    it("blocks subscription while paused", async () => {
      const f = await loadFixture(deploy);
      await f.app.pause();
      await expect(f.app.connect(f.alice).subscribe()).to.be.revertedWith("PORTLG paused");
    });
    it("blocks reward claims while paused", async () => {
      const f = await loadFixture(active);
      await f.app.connect(f.alice).protectedAction();
      await f.app.pause();
      await expect(f.app.connect(f.alice).getPotRewards()).to.be.revertedWith("PORTLG paused");
    });
    it("accrues no reward when rewardPerAction is zero", async () => {
      const f = await loadFixture(deploy);
      await f.app.setRewardPerAction(0);
      await f.app.connect(f.alice).subscribe();
      await f.app.connect(f.alice).protectedAction();
      expect((await f.app.accountStatus(f.alice.address)).pendingRewards).eq(0);
    });
    it("keeps pending rewards when the reward pool cannot pay the claim", async () => {
      const f = await loadFixture(active);
      await f.app.setRewardPerAction(e("1000")); // larger than the 100 POT pool
      await f.app.connect(f.alice).protectedAction();
      await expect(f.app.connect(f.alice).getPotRewards()).to.be.revertedWith("POT transfer failed");
      expect((await f.app.accountStatus(f.alice.address)).pendingRewards).eq(e("1000"));
    });
    it("rejects a zero token address and a zero price in the constructor", async () => {
      const f = await loadFixture(deploy);
      await expect(ethers.deployContract("PORTLGPhase2", [ethers.ZeroAddress, 1, 0])).to.be.revertedWith("Invalid POT token");
      await expect(ethers.deployContract("PORTLGPhase2", [f.alice.address, 0, 0])).to.be.revertedWith("Price is zero");
    });
    it("validates top-up arguments", async () => {
      const f = await loadFixture(active);
      await expect(f.app.authorizeCreditTopUp(ethers.ZeroAddress, 100)).to.be.revertedWith("Invalid account");
      await expect(f.app.authorizeCreditTopUp(f.alice.address, 0)).to.be.revertedWith("No credits");
      await expect(f.app.authorizeCreditTopUp(f.bob.address, 100)).to.be.revertedWith("Not subscribed");
    });
    it("reports the action as locked in accountStatus when paused", async () => {
      const f = await loadFixture(active);
      expect((await f.app.accountStatus(f.alice.address)).actionUnlocked).eq(true);
      await f.app.pause();
      expect((await f.app.accountStatus(f.alice.address)).actionUnlocked).eq(false);
    });
  });
});