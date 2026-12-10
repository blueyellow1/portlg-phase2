# Testing

Run `npm test` (Hardhat, in-process network, no wallet or testnet funds needed).

| Suite | File | Covers |
|---|---|---|
| Deployed contract | `test/PORTLGGuardLiteV3.test.js` | ownership, pause/unpause, `protectedAction`, bridge URL, `transferOwnership` |
| On-chain subscription | `test/PORTLGPhase2.test.js` | subscription transfer and 1,000 credits, one credit per action, lock at 200, owner top-up, POT renewal, reward accrual and claim, pause, price/reward config, ownership |
| On-chain subscription edge cases | same file, "edge cases and guards" | double subscribe, early renewal, paused subscribe/claim, zero reward, underfunded reward pool, constructor and top-up argument checks |

`MockPOT` is test-only and must never be used as a production token.

CI (`.github/workflows/test.yml`) runs `npm test` and `npm run compile` on every push and pull request.
