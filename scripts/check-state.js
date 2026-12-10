// Read-only check of the deployed contract (no transaction, no gas).
// Usage: npm run state:testnet
const { ethers } = require("hardhat");

const ADDRESS = process.env.PORTLG_ADDRESS || "0xfF1642fb94cf1ef12BAfaE0810C084B3ff8A83e8";

async function main() {
  const guard = await ethers.getContractAt("PORTLGGuardLiteV3", ADDRESS);
  console.log("Contract:", ADDRESS);
  console.log("owner():     ", await guard.owner());
  console.log("paused():    ", await guard.paused());
  console.log("bridgeUrl(): ", await guard.bridgeUrl());
}

main().catch((e) => { console.error(e); process.exitCode = 1; });
