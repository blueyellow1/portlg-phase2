# PortalDOT V3 EVM deployment

1. Run `npm install`.
2. Copy `.env.example` to `.env`; set `PRIVATE_KEY`, `POT_TOKEN_ADDRESS` and `SUBSCRIPTION_PRICE_WEI`.
3. Confirm official PortalDOT V3 Testnet POT ERC-20 address and decimals. Amounts are token base units.
4. Run `npm test` and `npm run compile`.
5. Deploy using `npm run deploy:testnet`.
6. The script writes `deployments/portaldotV3Testnet-phase2.json`. Verify it in the explorer.
7. Enter the deployed contract address in the frontend.

Never commit `.env` or a private key. Phase 1 deployment is recorded separately.
