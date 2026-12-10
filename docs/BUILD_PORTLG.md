# Build PORTLG: Portaldot V3 Testnet

Step-by-step guide to build, test, deploy and verify **PORTLGGuardLiteV3**, an EVM smart contract on **Portaldot V3 Testnet**.

| Item | Value |
|---|---|
| Project | PORTLG (Team Wilkris) |
| Contract | `PORTLGGuardLiteV3` |
| VM | EVM (Solidity ^0.8.24) |
| Network | Portaldot V3 Testnet |
| Chain ID | `420420777` |
| RPC | `https://test-evm-rpc-v3.portaldot.dev` |
| Explorer | `https://scanner-testnet-v3.portaldot.dev` |
| Native token | tPOT (test token) |
| Bridge | `https://bridge.portaldot.dev/` |

---

## 1. What you are building

`PORTLGGuardLiteV3` is a small guardrail contract:

- The deployer becomes the **owner**.
- The owner can **pause** and **unpause** the contract.
- Any wallet can call **`protectedAction()`** while the contract is active. Each call emits `ProtectedActionExecuted(address)`.
- While paused, `protectedAction()` reverts with `PORTLG is paused`.
- The owner can hand over control with `transferOwnership(address)`.
- `bridgeUrl()` returns the Portaldot Bridge link (free read call).

A web dashboard (`frontend/index.html`) lets users run the protected action and lets the owner pause or unpause.

## 2. Prerequisites

- Node.js 18 or newer and npm
- A wallet (MetaMask) with the Portaldot V3 Testnet added:
  - Network name: `Portaldot V3 Testnet`
  - RPC URL: `https://test-evm-rpc-v3.portaldot.dev`
  - Chain ID: `420420777`
  - Currency symbol: `tPOT`
  - Block explorer: `https://scanner-testnet-v3.portaldot.dev`
- tPOT from the testnet faucet. Deployment needs a noticeable amount of gas, so request enough before deploying.

## 3. Project structure

```
portlg/
├── contracts/PORTLGGuardLiteV3.sol     smart contract
├── test/PORTLGGuardLiteV3.test.js      Hardhat tests
├── scripts/deploy.js                   deploy and record result
├── scripts/check-state.js              read-only state check
├── deployments/portaldotV3Testnet.json deployment record
├── frontend/index.html                 wallet dashboard (static, Netlify-ready)
├── docs/                               documentation
├── hardhat.config.js
└── package.json
```

## 4. Install and compile

```bash
npm install
npx hardhat compile
```

Compiler: Solidity `0.8.24`, optimizer on (200 runs).

## 5. Run the tests

```bash
npx hardhat test
```

The suite covers deployment, `protectedAction`, `pause`/`unpause`, ownership transfer and access control. See [TESTING.md](TESTING.md) for the full list.

## 6. Deploy

### Option A: Remix IDE + MetaMask (used for the live deployment)

1. Open `https://remix.ethereum.org` and create `PORTLGGuardLiteV3.sol` with the contract code.
2. **Solidity Compiler:** choose `0.8.24` or newer and click **Compile**.
3. **Deploy & Run Transactions:** set Environment to **Injected Provider - MetaMask** and make sure MetaMask is on Portaldot V3 Testnet.
4. Select `PORTLGGuardLiteV3` and click **Deploy**, then confirm in MetaMask.
5. Copy the contract address, transaction hash and block details from the Remix terminal.

### Option B: Hardhat

```bash
cp .env.example .env        # then set PRIVATE_KEY (throwaway testnet wallet only)
npm run deploy:testnet
```

The script prints the contract address, transaction hash and block, and writes them to `deployments/`.

## 7. Verify the deployment (read-only, no gas)

```bash
npm run state:testnet
```

Expected output shape:

```
owner():      0x3702E34a1EE693E25a1B9D7Debf52152761875B8
paused():     false
bridgeUrl():  https://bridge.portaldot.dev/
```

You can also search the contract address or transaction hash in the explorer: `https://scanner-testnet-v3.portaldot.dev`.

## 8. Interact

| Action | Function | Who | Effect |
|---|---|---|---|
| Run guarded action | `protectedAction()` | anyone, while active | emits `ProtectedActionExecuted` |
| Stop the action | `pause()` | owner | sets `paused = true`, emits `Paused` |
| Resume | `unpause()` | owner | sets `paused = false`, emits `Unpaused` |
| Change owner | `transferOwnership(newOwner)` | owner | updates `owner` |
| Read state | `owner()`, `paused()` | anyone | view |
| Bridge link | `bridgeUrl()` | anyone | returns `https://bridge.portaldot.dev/` |

## 9. Deploy the dashboard

1. Open `frontend/index.html` and edit the `CONFIG` block near the top: `CONTRACT`, `TREASURY`, `BRIDGE_URL`.
2. Zip the `frontend` folder (or just the `index.html`) and drop it at `https://app.netlify.com/drop`.
3. Connect the owner wallet to enable the Pause and Unpause buttons.

## 10. Deployment record (live)

See [DEPLOYMENT_RECORD.md](DEPLOYMENT_RECORD.md).

## 11. Troubleshooting

| Problem | Likely cause | Fix |
|---|---|---|
| Deploy fails or hangs | Not enough tPOT for gas | Request more from the faucet and retry |
| `Not contract owner` | Calling `pause`/`unpause` from a non-owner wallet | Connect the owner wallet |
| `PORTLG is paused` | Contract is paused | Owner calls `unpause()` |
| `Already paused` / `Not paused` | Duplicate pause/unpause | Read `paused()` first |
| Wrong network banner in the dashboard | Wallet is on another chain | Click **Switch network** |
| Hardhat cannot reach the RPC | Network or RPC issue | Check `PORTALDOT_RPC_URL` in `.env` |
