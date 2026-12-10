# PortalDOT V3 EVM deployment

1. Run `npm install`.
2. Copy `.env.example` to `.env` and set `PRIVATE_KEY` (a throwaway testnet key) and `SUBSCRIPTION_PRICE_WEI`.
3. Choose the payment token:
   - **Official POT ERC-20:** set `POT_TOKEN_ADDRESS`. Confirm its address and decimals first; amounts are in token base units.
   - **Testnet demo only:** set `DEPLOY_DEMO_TOKEN=true`. The script deploys `MockPOT` (open `mint()`, no value) and mints 1,000,000 to the deployer.
4. Run `npm test` and `npm run compile`.
5. Deploy with `npm run deploy:onchain`.
6. The script prints the contract address and the **contract-creation transaction hash** and writes `deployments/portaldotV3Testnet-onchain.json`. Check both in the explorer (https://scanner-testnet-v3.portaldot.dev).
7. Fund the reward pool if `REWARD_PER_ACTION_WEI` is non-zero (transfer POT to the contract address).
8. Enter the deployed address in `frontend/onchain-subscription.html`, and record the address and creation transaction in the README table.

Never commit `.env` or a private key. The deployed pause/unpause contract is recorded separately in `deployments/portaldotV3Testnet.json`.
