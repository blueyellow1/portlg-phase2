# Security notes

- Subscription and credit checks execute in Solidity; frontend state is not trusted.
- Owner-only configuration and top-up functions are privileged. Use a dedicated operations account and consider multisig ownership before mainnet.
- The USD top-up path is not a payment gateway. A compromised operator could grant credits without payment; production integration needs authenticated payment webhooks, replay protection and reconciliation.
- POT rewards are liabilities against the contract's token balance. Fund the pool and set conservative reward parameters.
- The sample `protectedAction()` only emits an event. Integrate the real protected operation and review before production.
- No independent security audit is claimed.
