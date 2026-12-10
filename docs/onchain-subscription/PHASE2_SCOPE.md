# Phase 2 scope and integration boundaries

## Implemented on-chain
- POT ERC-20 subscription payment through `transferFrom` after user approval.
- 1,000 initial credits per successful subscription.
- One credit consumed per successful `protectedAction()` call.
- The action is blocked at 200 credits or fewer.
- Owner-authorized credit top-up after an external payment has been verified.
- Configurable POT reward accrual per successful action and user claim.
- Owner pause/unpause and ownership transfer.

## Important boundaries
- The contract does not charge USD or process cards. A $0.99 top-up requires a payment provider and trusted backend/operator to verify payment before calling `authorizeCreditTopUp`. Do not expose the owner key in the browser.
- `getPotRewards()` transfers POT already held by the contract. Fund the reward pool before setting a non-zero `rewardPerAction`; otherwise claims may fail for insufficient balance.
- Subscription price is a constructor parameter in POT base units. Confirm official POT token address, decimals and desired price before deployment.
- `protectedAction()` is a gated demonstration hook until the actual guarded operation is integrated.
- The frontend stores only public contract configuration in localStorage; access and credits are read from the contract.

The deployed pause/unpause contract is `contracts/PORTLGGuardLiteV3.sol` (record in `deployments/portaldotV3Testnet.json`). This on-chain subscription contract, `PORTLGPhase2`, is a tested extension that has not been deployed yet.
