const { expect } = require("chai");
const { ethers } = require("hardhat");
const { loadFixture } = require("@nomicfoundation/hardhat-toolbox/network-helpers");

describe("PORTLGGuardLiteV3", function () {
  async function deployFixture() {
    const [owner, alice, bob] = await ethers.getSigners();
    const guard = await ethers.deployContract("PORTLGGuardLiteV3");
    await guard.waitForDeployment();
    return { guard, owner, alice, bob };
  }

  describe("Deployment", function () {
    it("sets the deployer as owner", async function () {
      const { guard, owner } = await loadFixture(deployFixture);
      expect(await guard.owner()).to.equal(owner.address);
    });

    it("starts unpaused", async function () {
      const { guard } = await loadFixture(deployFixture);
      expect(await guard.paused()).to.equal(false);
    });

    it("exposes the Portaldot Bridge link", async function () {
      const { guard } = await loadFixture(deployFixture);
      expect(await guard.BRIDGE_URL()).to.equal("https://bridge.portaldot.dev/");
      expect(await guard.bridgeUrl()).to.equal("https://bridge.portaldot.dev/");
    });
  });

  describe("protectedAction", function () {
    it("lets any user call it while active and emits an event", async function () {
      const { guard, alice } = await loadFixture(deployFixture);
      await expect(guard.connect(alice).protectedAction())
        .to.emit(guard, "ProtectedActionExecuted")
        .withArgs(alice.address);
    });

    it("lets the owner call it too", async function () {
      const { guard, owner } = await loadFixture(deployFixture);
      await expect(guard.protectedAction())
        .to.emit(guard, "ProtectedActionExecuted")
        .withArgs(owner.address);
    });

    it("reverts for everyone while paused", async function () {
      const { guard, alice } = await loadFixture(deployFixture);
      await guard.pause();
      await expect(guard.connect(alice).protectedAction()).to.be.revertedWith("PORTLG is paused");
      await expect(guard.protectedAction()).to.be.revertedWith("PORTLG is paused");
    });
  });

  describe("pause / unpause", function () {
    it("lets the owner pause and emits Paused", async function () {
      const { guard, owner } = await loadFixture(deployFixture);
      await expect(guard.pause()).to.emit(guard, "Paused").withArgs(owner.address);
      expect(await guard.paused()).to.equal(true);
    });

    it("lets the owner unpause and emits Unpaused", async function () {
      const { guard, owner } = await loadFixture(deployFixture);
      await guard.pause();
      await expect(guard.unpause()).to.emit(guard, "Unpaused").withArgs(owner.address);
      expect(await guard.paused()).to.equal(false);
    });

    it("restores protectedAction after unpause", async function () {
      const { guard, alice } = await loadFixture(deployFixture);
      await guard.pause();
      await guard.unpause();
      await expect(guard.connect(alice).protectedAction()).to.emit(guard, "ProtectedActionExecuted");
    });

    it("rejects pause from a non-owner", async function () {
      const { guard, alice } = await loadFixture(deployFixture);
      await expect(guard.connect(alice).pause()).to.be.revertedWith("Not contract owner");
    });

    it("rejects unpause from a non-owner", async function () {
      const { guard, alice } = await loadFixture(deployFixture);
      await guard.pause();
      await expect(guard.connect(alice).unpause()).to.be.revertedWith("Not contract owner");
    });

    it("rejects pausing twice", async function () {
      const { guard } = await loadFixture(deployFixture);
      await guard.pause();
      await expect(guard.pause()).to.be.revertedWith("Already paused");
    });

    it("rejects unpausing when not paused", async function () {
      const { guard } = await loadFixture(deployFixture);
      await expect(guard.unpause()).to.be.revertedWith("Not paused");
    });
  });

  describe("transferOwnership", function () {
    it("moves ownership to the new owner", async function () {
      const { guard, alice } = await loadFixture(deployFixture);
      await guard.transferOwnership(alice.address);
      expect(await guard.owner()).to.equal(alice.address);
    });

    it("gives the new owner pause rights and removes them from the old owner", async function () {
      const { guard, owner, alice } = await loadFixture(deployFixture);
      await guard.transferOwnership(alice.address);
      await expect(guard.connect(alice).pause()).to.emit(guard, "Paused").withArgs(alice.address);
      await guard.connect(alice).unpause();
      await expect(guard.connect(owner).pause()).to.be.revertedWith("Not contract owner");
    });

    it("rejects the zero address", async function () {
      const { guard } = await loadFixture(deployFixture);
      await expect(guard.transferOwnership(ethers.ZeroAddress)).to.be.revertedWith("Invalid address");
    });

    it("rejects calls from a non-owner", async function () {
      const { guard, alice, bob } = await loadFixture(deployFixture);
      await expect(guard.connect(alice).transferOwnership(bob.address)).to.be.revertedWith("Not contract owner");
    });
  });
});
