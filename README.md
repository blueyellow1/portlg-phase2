# PORTLG Phase 2

**PORTLG is a smart-contract guardrail for the PortalDOT EVM.** A protected action can be switched off instantly by the owner (pause), and in Phase 2 it is also gated by an on-chain POT subscription with a metered credit balance, so access and usage are enforced by the contract rather than by a website.

Built by Team Wilkris for the Portaldot Hackathon 2026.

## Summary

| | Phase 1 | Phase 2 |
|---|---|---|
| Contract | `PORTLGGuardLiteV3` | `PORTLGPhase2` |
| What it does | Owner can pause/unpause; `protectedAction()` runs only while active | Everything in Phase 1, plus POT subscription, credit metering, rewards pool |
| Access control | Owner only for pause/unpause | Owner controls + per-user subscription and credits checked in Solidity |
| Payment | none | POT (ERC-20) `approve` + `transferFrom` |
| Status | Deployed and verified on PortalDOT V3 Testnet | Code, tests, deploy script and frontend complete; see [Phase 2 deployment](#phase-2-deployment) |

## Phase 1 deployment (PortalDOT V3 Testnet)

| Item | Value |
|---|---|
| Contract | `PORTLGGuardLiteV3` |
| Address | `0xfF1642fb94cf1ef12BAfaE0810C084B3ff8A83e8` |
| Contract-creation transaction | `0x07dfcdb3c279c776d559338311dc7caafc6224cb64bb2eb6d35f54f972fdfbc1` |
| Block | 827231 |
| Deployer / owner | `0x3702E34a1EE693E25a1B9D7Debf52152761875B8` |
| Network | PortalDOT V3 Testnet, chain ID `420420777` |
| Explorer | https://scanner-testnet-v3.portaldot.dev |

The transaction above is the contract-creation transaction (not a `protectedAction()` call). The same record is stored in [`legacy/phase1/deployments/portaldotV3Testnet.json`](legacy/phase1/deployments/portaldotV3Testnet.json), and the source is in [`contracts/legacy/PORTLGGuardLiteV3.sol`](contracts/legacy/PORTLGGuardLiteV3.sol). A working demo dashboard for this deployed contract is in [`legacy/phase1/dashboard/index.html`](legacy/phase1/dashboard/index.html); the original Phase 1 docs are in [`legacy/phase1/docs/`](legacy/phase1/docs/). Verify the live contract with `npm run state:phase1`.

## Phase 2 deployment

Phase 2 has not been deployed yet. When it is, the deploy script writes `deployments/portaldotV3Testnet-phase2.json` and prints the contract address and the contract-creation transaction hash; they are recorded here:

| Item | Value |
|---|---|
| Contract | `PORTLGPhase2` |
| Address | _to be filled after deployment_ |
| Contract-creation transaction | _to be filled after deployment_ |

## How Phase 2 works

1. The user approves the POT token and calls `subscribe()`. The contract pulls the subscription price and grants **1,000 credits**.
2. Each successful `protectedAction()` consumes **one credit**.
3. When credits reach **200**, `protectedAction()` locks. The user can `renewSubscription()` with POT, or the operator can add credits with `authorizeCreditTopUp()` after an external payment has been verified.
4. Each action can accrue a POT reward (`rewardPerAction`). Users claim it with `getPotRewards()`, paid from the contract's funded POT balance.
5. The owner can `pause()` everything instantly, change price and reward, and transfer ownership.

All of these checks run in Solidity. The frontend only displays state read from the contract.

## Why it matters (commercial case)

This is a proposed model, not a claim of existing revenue.

- **Problem.** Teams that ship contracts today usually have either no emergency stop, or a stop that anyone with the admin key can flip with no usage accounting. Paid on-chain services also meter access off-chain, which the user cannot verify.
- **Offer.** A drop-in, auditable pattern: emergency pause plus pay-per-use credits that are enforced and visible on-chain.
- **Revenue model.** Subscription in POT (price set by the owner), credit top-ups paid by a payment provider and credited by the operator, and an optional reward pool that returns POT to active users to drive engagement.
- **Why PortalDOT.** Payments and rewards are denominated in the network's own token, which creates direct demand for POT and keeps the whole loop on one chain.
- **What is still needed for production.** The real guarded operation behind `protectedAction()`, a payment-provider integration for top-ups, multisig ownership, and an independent audit (see [`docs/SECURITY.md`](docs/SECURITY.md)).

## Repository layout

```
contracts/
  PORTLGPhase2.sol            Phase 2 contract
  interfaces/IERC20Minimal.sol
  legacy/PORTLGGuardLiteV3.sol  Phase 1 contract (deployed)
  mocks/MockPOT.sol           test/demo-only ERC-20
frontend/index.html           MetaMask interface (single file, no build step)
scripts/
  deploy-phase2.js            deploy + write deployments/*.json
  check-state.js              Phase 2: read owner / paused / token / price
  check-phase1-state.js       Phase 1: read the live deployed contract
test/
  PORTLGGuardLiteV3.test.js   Phase 1 regression tests
  PORTLGPhase2.test.js        Phase 2 tests
docs/                         architecture, deployment, scope, security, testing
legacy/phase1/                Phase 1 deployment record, dashboard and docs
.github/workflows/test.yml    CI: tests + compile on every push
```

## Quick start

```bash
npm install
npm test            # Phase 1 + Phase 2 test suites
npm run compile
```

### Deploy to PortalDOT V3 Testnet

```bash
cp .env.example .env
# set PRIVATE_KEY and SUBSCRIPTION_PRICE_WEI, then either:
#   POT_TOKEN_ADDRESS=<official POT ERC-20>     (preferred)
#   DEPLOY_DEMO_TOKEN=true                      (testnet demo only; deploys MockPOT)
npm run deploy:testnet
```

Network: PortalDOT V3 Testnet, chain ID `420420777`, RPC `https://test-evm-rpc-v3.portaldot.dev`. Full steps are in [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).

### Frontend

Open `frontend/index.html` in a browser with MetaMask (or host it as a static site), paste the deployed `PORTLGPhase2` address and connect. The page asks MetaMask to switch to (or add) PortalDOT V3 Testnet and warns if the wallet is on another network.

## Honest limits

- The contract takes payment in a POT **ERC-20**. It does not process USD or card payments; a `$0.99` top-up needs a payment provider and a trusted operator calling `authorizeCreditTopUp`.
- `MockPOT` is a test token with an open `mint()`. It is only for tests and testnet demos.
- Rewards are paid from the contract's own POT balance; fund the pool before setting a non-zero reward.
- `protectedAction()` is a gated demonstration hook until a real guarded operation is wired in.
- No independent audit is claimed. See [`docs/PHASE2_SCOPE.md`](docs/PHASE2_SCOPE.md) and [`docs/SECURITY.md`](docs/SECURITY.md).

## License

MIT. See [`LICENSE`](LICENSE).
