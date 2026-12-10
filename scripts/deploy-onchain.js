const { ethers, network } = require("hardhat");
const fs = require("fs");
const path = require("path");

// Deploys PORTLGPhase2.
//
// Token source (in priority order):
//   1. POT_TOKEN_ADDRESS  - an existing ERC-20 POT token (use this for the official token).
//   2. DEPLOY_DEMO_TOKEN=true - deploys the test-only MockPOT and uses it. TESTNET DEMOS ONLY:
//      MockPOT has an open mint() and has no real value. Never use it in production.
async function main() {
  const price = process.env.SUBSCRIPTION_PRICE_WEI;
  const reward = process.env.REWARD_PER_ACTION_WEI || "0";
  let tokenAddress = process.env.POT_TOKEN_ADDRESS;
  const useDemoToken = String(process.env.DEPLOY_DEMO_TOKEN).toLowerCase() === "true";

  if (!price) throw new Error("Set SUBSCRIPTION_PRICE_WEI in .env first.");
  if (!tokenAddress && !useDemoToken) {
    throw new Error("Set POT_TOKEN_ADDRESS in .env, or set DEPLOY_DEMO_TOKEN=true for a testnet demo token.");
  }

  const [deployer] = await ethers.getSigners();
  console.log("Network:", network.name, "Deployer:", deployer.address);

  let demoToken = null;
  if (!tokenAddress) {
    demoToken = await ethers.deployContract("MockPOT");
    await demoToken.waitForDeployment();
    tokenAddress = await demoToken.getAddress();
    const mintTx = await demoToken.mint(deployer.address, ethers.parseEther("1000000"));
    await mintTx.wait();
    console.log("DEMO token (MockPOT) deployed at:", tokenAddress, "- testnet demo only");
  }

  const app = await ethers.deployContract("PORTLGPhase2", [tokenAddress, price, reward]);
  await app.waitForDeployment();
  const tx = app.deploymentTransaction();
  const receipt = await tx.wait();

  const record = {
    name: "PORTLGPhase2",
    network: network.name,
    chainId: Number((await ethers.provider.getNetwork()).chainId),
    contractAddress: await app.getAddress(),
    potTokenAddress: tokenAddress,
    potTokenIsDemoMock: Boolean(demoToken),
    subscriptionPriceWei: price,
    rewardPerActionWei: reward,
    transactionHash: tx.hash,
    blockNumber: receipt.blockNumber,
    deployer: deployer.address,
    deployedAt: new Date().toISOString(),
    status: "deployed"
  };

  const dir = path.join(__dirname, "..", "deployments");
  fs.mkdirSync(dir, { recursive: true });
  const out = path.join(dir, `${network.name}-onchain.json`);
  fs.writeFileSync(out, JSON.stringify(record, null, 2) + "\n");
  console.log("PORTLGPhase2:", record.contractAddress);
  console.log("Contract-creation tx:", record.transactionHash);
  console.log("Record written to:", out);
}

main().catch((e) => { console.error(e); process.exitCode = 1; });
