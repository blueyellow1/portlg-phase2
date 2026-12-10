# Architecture

## Components

```
User wallet (MetaMask, EVM)
        |
        v
Dashboard (frontend/index.html, static)  --->  Portaldot Bridge (https://bridge.portaldot.dev/)
        |
        v  JSON-RPC (ethers v6)
Portaldot V3 Testnet (chain 420420777)
        |
        v
PORTLGGuardLiteV3  (0xfF1642fb94cf1ef12BAfaE0810C084B3ff8A83e8)
```

## Contract state

| Variable | Type | Meaning |
|---|---|---|
| `owner` | `address` | Wallet allowed to pause, unpause and transfer ownership |
| `paused` | `bool` | When true, `protectedAction()` reverts |
| `BRIDGE_URL` | `string constant` | Portaldot Bridge link |

## Events

| Event | Emitted by |
|---|---|
| `Paused(address account)` | `pause()` |
| `Unpaused(address account)` | `unpause()` |
| `ProtectedActionExecuted(address account)` | `protectedAction()` |

## Access control

| Function | Caller | Guard |
|---|---|---|
| `pause()` | owner | `onlyOwner`, requires not paused |
| `unpause()` | owner | `onlyOwner`, requires paused |
| `transferOwnership(address)` | owner | `onlyOwner`, non-zero address |
| `protectedAction()` | anyone | `whenNotPaused` |
| `bridgeUrl()` | anyone | pure |

## Dashboard behaviour

- Detects the wrong network and offers a one-click add or switch to Portaldot V3 Testnet.
- Reads `paused()` and `owner()` and enables Pause/Unpause only for the owner wallet.
- Free credits and the subscription state, rewards, leaderboard and points are stored in the browser (`localStorage`). They are an application layer on top of the contract; the on-chain guard is the contract itself.
- Subscription payments are plain tPOT transfers to the configured treasury address.
- Language switch: English and Swahili.

## Limits of this design

- The contract does not charge fees or check subscriptions; subscription and credits are enforced by the dashboard only.
- Points payouts to tPOT need a backend or treasury service; the static site only records the request.
- Ownership is a single address (no multisig). Use a safe wallet for the owner on mainnet.
