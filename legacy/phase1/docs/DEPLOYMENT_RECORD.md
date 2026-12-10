# Deployment Record: PORTLG on Portaldot V3 Testnet

Values below are recorded as reported by Remix IDE and the deploying team. Confirm any value against the explorer: `https://scanner-testnet-v3.portaldot.dev`.

| Field | Value |
|---|---|
| Build name | PORTLG |
| Team | Team Wilkris |
| Network | Portaldot V3 Testnet |
| VM | EVM |
| Chain ID | `420420777` |
| Status | 1 — Transaction mined and execution completed |
| Constructor | `PORTLGGuardLiteV3` |
| Contract address | `0xfF1642fb94cf1ef12BAfaE0810C084B3ff8A83e8` |
| Transaction hash | `0x07dfcdb3c279c776d559338311dc7caafc6224cb64bb2eb6d35f54f972fdfbc1` |
| EVM transaction ID | `0x07dfcdb3c279c776d559338311dc7caafc6224cb64bb2eb6d35f54f972fdfbc1` |
| Block hash | `0xa5cb63461286704649d62ab2dbc9c9c618ccb0c9008b631737a84764bb8db816` |
| Block number | `827231` |
| From (deployer / owner / protected-action wallet) | `0x3702E34a1EE693E25a1B9D7Debf52152761875B8` |
| To | `PORTLGGuardLiteV3.(constructor)` |
| Transaction cost (as reported by Remix) | `6825079743876678` |
| Total tPOT used on deployment | `43.8087 tPOT` |
| Deployed with | Remix IDE + MetaMask |

## Machine-readable copy

`deployments/portaldotV3Testnet.json`

## Notes

- The transaction hash and the EVM transaction ID are the same value on this network.
- The owner wallet is the only wallet that can call `pause()`, `unpause()` and `transferOwnership()`.
- Any wallet can call `protectedAction()` while the contract is not paused.
- An earlier contract (`PORTLGuardLite`) was deployed previously on the same network. This record covers `PORTLGGuardLiteV3` only.
