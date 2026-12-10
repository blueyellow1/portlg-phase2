# PORTLG (Phase 2)

**PORTLG is a pause/unpause guardrail smart contract with a wallet dashboard, live on the PortalDOT V3 Testnet (EVM).** The contract owner can switch a protected action off for everyone in one transaction, and users run that action from a bilingual (English / Swahili) wallet dashboard with a free-credit tier, a tPOT subscription, daily rewards and a leaderboard.

Built by Team Wilkris for the Portaldot Hackathon 2026.

## Live deployment

| | |
|---|---|
| Contract | `PORTLGGuardLiteV3` |
| Address | `0xfF1642fb94cf1ef12BAfaE0810C084B3ff8A83e8` |
| Contract-creation transaction | `0x07dfcdb3c279c776d559338311dc7caafc6224cb64bb2eb6d35f54f972fdfbc1` |
| Block | `827231` |
| Block hash | `0xa5cb63461286704649d62ab2dbc9c9c618ccb0c9008b631737a84764bb8db816` |
| Deployer / owner | `0x3702E34a1EE693E25a1B9D7Debf52152761875B8` |
| Network | PortalDOT V3 Testnet, chain ID `420420777`, RPC `https://test-evm-rpc-v3.portaldot.dev` |
| Deploy cost (as reported by Remix) | 43.8087 tPOT |
| Explorer | https://scanner-testnet-v3.portaldot.dev |
| Bridge | https://bridge.portaldot.dev/ |

The transaction hash above is the contract-creation transaction, not a `protectedAction()` call. Machine-readable copy: [`deployments/portaldotV3Testnet.json`](deployments/portaldotV3Testnet.json). Full record: [`docs/DEPLOYMENT_RECORD.md`](docs/DEPLOYMENT_RECORD.md).

## Try it in two minutes

1. Open `frontend/index.html` in a browser with MetaMask (or host the file on any static host such as Netlify Drop; it is a single file).
2. Click **Connect Wallet**. If you are on the wrong network the page says so, and **Switch network** adds PortalDOT V3 Testnet in one click.
3. Click **Run Protected Action** and approve the transaction. The activity list links the transaction on the explorer, where you will see a `ProtectedActionExecuted` event from your address.
4. As the owner wallet, use **Pause contract**. Run the action again: it reverts with `PORTLG is paused`. **Unpause contract** restores it.

No wallet needed to verify the deployment: `npm install && npm run state:testnet` reads `owner()`, `paused()` and `bridgeUrl()` from the live contract.

## What is on-chain and what is not

| Feature | Where it runs |
|---|---|
| `pause()`, `unpause()`, `protectedAction()`, `transferOwnership()`, `bridgeUrl()` | **On-chain**, enforced by `PORTLGGuardLiteV3` |
| Owner-only pause controls, paused/active state | **On-chain**, read live by the dashboard |
| Free credits (1,000), lock at 200, subscription period | **In the browser** (`localStorage`) |
| Subscription payment | A real tPOT transfer to the treasury address set in the dashboard `CONFIG` |
| Daily gift box, likes, shares, comments, points | **In the browser** |
| Leaderboard | Demo rows (labelled "demo") plus your own score |
| Points to tPOT payout | **Recorded in the browser only.** Real payouts need a treasury service |

The dashboard says this in its own messages. Browser-side state can be cleared by the user, so it is a product demo, not enforcement. Moving subscription, credits and rewards on-chain is what the next-step contract below does.

## Next step: on-chain subscription (tested, not deployed)

[`contracts/PORTLGPhase2.sol`](contracts/PORTLGPhase2.sol) moves the subscription and credit rules into Solidity: POT ERC-20 `approve` + `transferFrom` subscription, 1,000 credits, one credit per action, lock at 200, owner-authorised top-ups after external payment, a funded POT rewards pool, pause and ownership controls. It has its own tests and frontend ([`frontend/onchain-subscription.html`](frontend/onchain-subscription.html)) and docs ([`docs/onchain-subscription/`](docs/onchain-subscription/)). It is **not deployed**, because it needs an official POT ERC-20 address.

## Why it matters (commercial case)

This is a proposed model, not a claim of existing revenue.

- **Problem.** Teams shipping contracts often have no emergency stop, or a stop with no usage accounting. Paid on-chain services usually meter access off-chain where users cannot verify it.
- **Offer.** A small, auditable pattern: an emergency pause plus pay-per-use credits, with a wallet front end that makes the paid tier, the free tier and rewards understandable to ordinary users.
- **Revenue model.** Subscription in tPOT/POT, credit top-ups, and a rewards pool that returns tokens to active users to drive engagement.
- **Why PortalDOT.** Payments and rewards are in the network's own token, which creates direct demand for it and keeps the loop on one chain; the official bridge brings users in from BSC.
- **Needed for production.** On-chain credit accounting (the next-step contract), a payout service for rewards, multisig ownership and an independent audit. See [`docs/onchain-subscription/SECURITY.md`](docs/onchain-subscription/SECURITY.md).

## Repository layout

```
contracts/
  PORTLGGuardLiteV3.sol          deployed contract
  PORTLGPhase2.sol               on-chain subscription contract (not deployed)
  interfaces/, mocks/            ERC-20 interface, test-only MockPOT
frontend/
  index.html                     wallet dashboard for the deployed contract
  onchain-subscription.html      UI for PORTLGPhase2
test/
  PORTLGGuardLiteV3.test.js      17 tests, deployed contract
  PORTLGPhase2.test.js           26 tests, on-chain subscription contract
scripts/
  deploy.js, check-state.js      deploy / read the PORTLGGuardLiteV3 contract
  deploy-onchain.js, check-onchain-state.js   same for PORTLGPhase2
deployments/                     deployment records (JSON)
docs/                            build guide, architecture, testing, deployment record,
                                 cross-chain example; onchain-subscription/ for PORTLGPhase2
.github/workflows/test.yml       CI: compile + test on every push
```

## Quick start

Requires **Node.js 22 or newer** (Hardhat's native engine does not load on Node 20).

```bash
npm install
npm test               # both test suites
npm run compile
npm run state:testnet  # read the live contract (no gas)
```

Deploy your own copy of the guardrail (throwaway testnet wallet only):

```bash
cp .env.example .env   # set PRIVATE_KEY
npm run deploy:testnet
```

To use the dashboard with your own deployment, edit the `CONFIG` block at the top of the script in `frontend/index.html` (`CONTRACT`, `TREASURY`).

## Honest limits

- No independent audit is claimed.
- Credits, points and the subscription period in the dashboard live in the user's browser; only pause/unpause/protectedAction and tPOT payments are on-chain.
- Reward payouts are not automated.
- An earlier contract (`PORTLGuardLite`) was deployed once on the same network and is unused; `PORTLGGuardLiteV3` above is the one in use.

## License

MIT. See [`LICENSE`](LICENSE).
