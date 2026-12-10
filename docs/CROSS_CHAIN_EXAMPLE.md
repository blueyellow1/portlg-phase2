# Cross-chain call example

Example flow for getting funds onto Portaldot with the official bridge and then calling the contract. This is a usage example; add your own transaction hashes below after you run it.

Bridge: `https://bridge.portaldot.dev/`

## Steps

1. Open the Portaldot Bridge and connect your wallet.
2. Bridge funds from BSC to Portaldot, following the bridge's on-screen instructions.
3. In MetaMask, switch to **Portaldot V3 Testnet** (chain ID `420420777`).
4. Open the PORTLG dashboard and connect the same wallet.
5. Click **Run Protected Action**. The wallet sends `protectedAction()` to `0xfF1642fb94cf1ef12BAfaE0810C084B3ff8A83e8`.
6. Open the explorer, search the transaction hash and confirm a `ProtectedActionExecuted` event from your address.

## Same call from code (ethers v6)

```js
import { ethers } from "ethers";

const provider = new ethers.JsonRpcProvider("https://test-evm-rpc-v3.portaldot.dev");
const signer = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

const abi = ["function protectedAction()"];
const guard = new ethers.Contract("0xfF1642fb94cf1ef12BAfaE0810C084B3ff8A83e8", abi, signer);

const tx = await guard.protectedAction();
console.log("tx:", tx.hash);
await tx.wait();
```

## Your run log

| Step | Transaction hash | Date |
|---|---|---|
| Bridge transfer | _add hash here_ | |
| `protectedAction()` | _add hash here_ | |
