# Architecture

`PORTLGPhase2` is the on-chain source of truth for subscription state, action credits, pause state and pending POT rewards. The user approves the configured ERC-20 POT token and calls `subscribe()`. A successful transfer grants 1,000 credits. `protectedAction()` requires an active subscription, an unpaused contract and more than 200 credits; it consumes one credit and accrues the configured reward amount. Rewards are claimed separately and paid from the contract's POT balance.

The owner can pause the contract, configure price/reward parameters and authorize credit top-ups. USD payments are external: an operator should authorize credits only after a payment provider confirms payment.
