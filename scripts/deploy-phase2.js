const { ethers, network } = require("hardhat");
const fs = require("fs"); const path = require("path");
async function main() {
  const tokenAddress = process.env.POT_TOKEN_ADDRESS;
  const price = process.env.SUBSCRIPTION_PRICE_WEI;
  const reward = process.env.REWARD_PER_ACTION_WEI || "0";
  if (!tokenAddress || !price) throw new Error("Set POT_TOKEN_ADDRESS and SUBSCRIPTION_PRICE_WEI in .env first.");
  const [deployer] = await ethers.getSigners();
  console.log("Network:", network.name, "Deployer:", deployer.address);
  const app = await ethers.deployContract("PORTLGPhase2", [tokenAddress, price, reward]);
  await app.waitForDeployment();
  const tx = app.deploymentTransaction(); const receipt = await tx.wait();
  const record = { name:"PORTLGPhase2", network:network.name, chainId:Number((await ethers.provider.getNetwork()).chainId), contractAddress:await app.getAddress(), potTokenAddress:tokenAddress, subscriptionPriceWei:price, rewardPerActionWei:reward, transactionHash:tx.hash, blockNumber:receipt.blockNumber, deployer:deployer.address, deployedAt:new Date().toISOString(), status:"deployed" };
  const out = path.join(__dirname,"..","deployments",`${network.name}-phase2.json`);
  fs.writeFileSync(out,JSON.stringify(record,null,2)+"\n"); console.log("PORTLGPhase2:",record.contractAddress,"Record:",out);
}
main().catch(e=>{console.error(e);process.exitCode=1;});