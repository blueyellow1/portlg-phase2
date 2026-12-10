# PORTLG Phase 1 (live on PortalDOT V3 Testnet)

Everything from the original Phase 1 repository, kept intact for reference and for judges to verify.

| Path | What it is |
|---|---|
| `../../contracts/legacy/PORTLGGuardLiteV3.sol` | Phase 1 contract source (compiled by Hardhat, so `npm test` covers it) |
| `deployments/portaldotV3Testnet.json` | Machine-readable deployment record; `transactionHash` is the contract-creation transaction |
| `dashboard/index.html` | Static wallet dashboard (English and Swahili), wired to the deployed Phase 1 contract |
| `docs/` | Original Phase 1 docs: build guide, architecture, deployment record, testing, cross-chain example |

Read the live Phase 1 contract (no gas, no wallet needed): `npm run state:phase1` with `PORTALDOT_RPC_URL` reachable.

Notes:
- Paths inside `docs/` (for example `scripts/deploy.js`) refer to the original Phase 1 repository layout, not this one.
- The dashboard keeps credits, points and the leaderboard in the browser (`localStorage`); subscription payments are plain tPOT transfers to the treasury address in its `CONFIG` block. Only `pause`, `unpause` and `protectedAction` are on-chain in Phase 1. The Phase 2 contract moves subscription and credits on-chain.
- This is not the Phase 2 deployment. Phase 2 code is `contracts/PORTLGPhase2.sol`.
