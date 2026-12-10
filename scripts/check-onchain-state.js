const { ethers } = require("hardhat");
async function main() {
 const address=process.env.PORTLG_ONCHAIN_ADDRESS; if(!address) throw new Error("Set PORTLG_ONCHAIN_ADDRESS.");
 const app=await ethers.getContractAt("PORTLGPhase2",address);
 console.log({owner:await app.owner(),paused:await app.paused(),potToken:await app.potToken(),subscriptionPrice:(await app.subscriptionPrice()).toString(),rewardPerAction:(await app.rewardPerAction()).toString()});
}
main().catch(e=>{console.error(e);process.exitCode=1;});