# PORTLG Phase 1 (preserved reference)

This folder keeps the Phase 1 deployment record. The historical PortalDOT V3 Testnet deployment is in `deployments/portaldotV3Testnet.json` (the `transactionHash` there is the contract-creation transaction).

The Phase 1 contract source now lives at `contracts/legacy/PORTLGGuardLiteV3.sol` so that Hardhat compiles it and `test/PORTLGGuardLiteV3.test.js` can run against it. It is not the Phase 2 deployment; Phase 2 code is `contracts/PORTLGPhase2.sol`.
