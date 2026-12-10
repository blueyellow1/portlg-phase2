# PORTLG Phase 2

PORTLG Phase 2 extends the Phase 1 guardrail with POT-powered subscriptions, contract-enforced Protected Action credits and funded POT rewards for the PortalDOT EVM environment.

## Features
- Subscribe by approving and paying the configured POT ERC-20 token.
- A successful subscription grants 1,000 credits.
- Each successful Protected Action consumes one credit.
- Protected Action locks when the balance reaches 200 credits.
- An authorized operator can add credits after verifying an external top-up payment.
- Users can claim accrued POT rewards, provided the contract has been funded.
- Owner pause/unpause controls and PortalDOT bridge link.

## Structure
- `contracts/PORTLGPhase2.sol` — Phase 2 contract.
- `contracts/mocks/MockPOT.sol` — test-only ERC-20 mock.
- `frontend/` — MetaMask browser interface.
- `test/` — Phase 1 regression and Phase 2 tests.
- `scripts/` — deployment and state inspection.
- `docs/` — architecture, deployment, testing and security notes.
- `legacy/phase1/` — preserved Phase 1 contract and deployment record.

## Quick start
```bash
npm install
cp .env.example .env
# Set official POT token address and confirmed POT price
npm test
npm run compile
npm run deploy:testnet
```

Network: PortalDOT V3 Testnet, chain ID `420420777`, RPC `https://test-evm-rpc-v3.portaldot.dev`.

## Required configuration
The repository does not guess the official POT ERC-20 address or subscription price. Set `POT_TOKEN_ADDRESS` and `SUBSCRIPTION_PRICE_WEI` in `.env`. Amounts are in token base units; verify POT decimals first.

## Payment and rewards caveats
The contract collects subscription payments in POT. It does **not** process USD/card payments. A `$0.99` credit top-up requires a payment provider plus a trusted backend/operator that verifies payment before calling `authorizeCreditTopUp`. Never put the owner private key in the frontend. POT rewards are paid from the contract's own token balance, so fund the reward pool before enabling non-zero rewards.

`protectedAction()` is currently a gated demonstration hook, not yet an integration with an external protected protocol operation. Review `docs/PHASE2_SCOPE.md` and `docs/SECURITY.md` before production use. No independent audit is claimed.
