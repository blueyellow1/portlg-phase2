# Testing

Run everything:

```bash
npm install
npx hardhat test
```

Test file: `test/PORTLGGuardLiteV3.test.js` (Hardhat, Mocha, Chai, ethers v6).

## Test cases

**Deployment**
1. Sets the deployer as owner
2. Starts unpaused
3. Exposes the Portaldot Bridge link (`BRIDGE_URL` and `bridgeUrl()`)

**protectedAction**
4. Any user can call it while active and it emits `ProtectedActionExecuted`
5. The owner can call it too
6. Reverts for everyone while paused (`PORTLG is paused`)

**pause / unpause**
7. Owner can pause and `Paused` is emitted
8. Owner can unpause and `Unpaused` is emitted
9. `protectedAction` works again after unpause
10. Non-owner cannot pause (`Not contract owner`)
11. Non-owner cannot unpause (`Not contract owner`)
12. Cannot pause twice (`Already paused`)
13. Cannot unpause when not paused (`Not paused`)

**transferOwnership**
14. Moves ownership to the new owner
15. New owner can pause; old owner loses the right
16. Rejects the zero address (`Invalid address`)
17. Rejects calls from a non-owner

## Running against the live testnet (read-only)

```bash
npm run state:testnet
```

This reads `owner()`, `paused()` and `bridgeUrl()` from the deployed contract without sending a transaction.

## Recording results

After running the suite, paste the terminal output in the pull request or in this file under a "Latest run" heading so reviewers can see the result.
