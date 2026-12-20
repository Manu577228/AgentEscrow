# AgentEscrow — final demo runbook (~3 minutes)

**Testnet only.** Record a real interaction after the production API and web builds
are both verified. Never display a wallet seed, private key, QR pairing URI,
browser developer tools with credentials, or an artifact containing personal data.
Use two separately controlled funded Testnet accounts (client and worker). Keep
the browser readable at 1080p, and use a guest entry if camera or wallet access is
unavailable. Cut wallet approval delays in editing; never simulate an approval.

## Shot sequence

| Time | On screen | Voiceover / action |
| --- | --- | --- |
| 0:00–0:20 | AgentGate, then guest or wallet-verified entry | “Autonomous agents can generate work, but payment needs a rule both parties can verify. AgentEscrow makes a payout conditional on an escrow agreement on Stellar.” Optional open-palm/pinch camera interaction only if tested. |
| 0:20–0:45 | Proof-to-Pay lab, enter a small public artifact, SHA-256 commitment and Proof Fracture | “The client precommits to exact bytes. A single byte changes the digest. This verifies integrity, not the quality of AI work.” |
| 0:45–1:15 | Live Execution, client Testnet wallet, distinct worker address, fund 0.1 XLM | “The client reviews and signs the simulation in their wallet. The Soroban contract locks the test assets. The confirmed transaction is inspectable independently.” Show confirmed receipt and explorer. |
| 1:15–1:45 | Escrow workspace, load receipt, switch to worker wallet, same artifact and proof | “Only the named worker can deliver the exact precommitted bytes before expiry. The contract verifies the hash and settles atomically.” Show the fresh Settled state and explorer transaction. |
| 1:45–2:13 | Public agreement index, search by worker or client address, open agreement | “PostgreSQL maintains a durable read model. Search from another browser or session, then re-read the actual Stellar ledger. The database cannot decide a payment.” Show observed ledger and the latest indexed transaction. |
| 2:13–2:38 | Independently recorded evidence and expiry transaction | “If the deliverable is not proven before the deadline, the contract supports expiry recovery to the original client. Our recorded AI worker and settlement evidence are publicly checkable.” Do not claim an old expiry transaction happened during this recording. |
| 2:38–3:00 | Architecture and GitHub README, contract explorer | “AgentEscrow: work, proven, paid. Wallets and Soroban authorize all transitions; the API independently verifies public observations. It is a Testnet prototype, and HashMatch proves exact byte equality, not semantic quality.” |

## Recorded evidence fallback (not a new wallet execution)

If signing or camera access fails, remain in guest mode and demonstrate the verified
historical agreement rather than presenting an unconfirmed payment as success.

- Client: `GALC4PAS6LQI4IZSHZJCGOLUHYQYO5NHZZOSRYLKX4XCI37MKWGNK3FN`
- Worker: `GBJ2VE3QCFS3C4JIQ3TJHZ2CWEVSPOLXQSESCQTDMLAXHAG6Z3W2N3WJ`
- Escrow ID: `fd14c8f87f23245fcdaa3bf2651f817d3a6ab476b48439dc57a150fcaf0c8596`
- [Funding transaction](https://stellar.expert/explorer/testnet/tx/d4aa04aaf70944aa7750d5cc373757dd96f04fbc59d8c5a81dd957a085c02e45)
- [Proof settlement transaction](https://stellar.expert/explorer/testnet/tx/ee3f5a7ffd1039c1a31b1b466b264adf41452504d1df9b802f81f06fa90dd69c)
- [Contract](https://stellar.expert/explorer/testnet/contract/CBRF7KGWEL65M5VZ2HZ2SZKMYB3B5SJ23DWNZJYDO2MPJJDYXQQER5QO)

This record was independently re-read on December 20, 2026, and its two confirmed
transactions were matched to the exact Testnet contract and reference. It was
seeded into the PostgreSQL recovery index to make the historical demonstration
available from a fresh session.
