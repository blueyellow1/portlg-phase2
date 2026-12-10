// Deploys PORTLGGuardLiteV3 and records the result in deployments/<network>.json
const fs = require("fs");
const path = require("path");
const { ethers, network } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Network:  ", network.name);
  console.log("Deployer: ", deployer.address);

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("Balance:  ", ethers.formatEther(balance), "tPOT");

  const guard = await ethers.deployContract("PORTLGGuardLiteV3");
  const tx = guard.deploymentTransaction();
  console.log("Deploy tx:", tx.hash);

  await guard.waitForDeployment();
  const receipt = await tx.wait();
  const address = await guard.getAddress();

  const record = {
    name: "PORTLGGuardLiteV3",
    network: network.name,
    chainId: Number((await ethers.provider.getNetwork()).chainId),
    contractAddress: address,
    transactionHash: tx.hash,
    blockNumber: receipt.blockNumber,
    blockHash: receipt.blockHash,
    deployer: deployer.address,
    gasUsed: receipt.gasUsed.toString(),
    deployedAt: new Date().toISOString()
  };

  const dir = path.join(__dirname, "..", "deployments");
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `${network.name}.json`);
  fs.writeFileSync(file, JSON.stringify(record, null, 2) + "\n");

  console.log("Contract: ", address);
  console.log("Block:    ", receipt.blockNumber, receipt.blockHash);
  console.log("Saved to: ", file);
}

main().catch((e) => { console.error(e); process.exitCode = 1; });
