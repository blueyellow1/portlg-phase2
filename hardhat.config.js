require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();
const PRIVATE_KEY = process.env.PRIVATE_KEY || "";
const RPC_URL = process.env.PORTALDOT_RPC_URL || "https://test-evm-rpc-v3.portaldot.dev";
module.exports = {
  solidity: { version: "0.8.24", settings: { optimizer: { enabled: true, runs: 200 } } },
  networks: { portaldotV3Testnet: { url: RPC_URL, chainId: 420420777, accounts: PRIVATE_KEY ? [PRIVATE_KEY] : [] } }
};