"use client";

import { useState } from "react";

const CONTRACT = "CBRF7KGWEL65M5VZ2HZ2SZKMYB3B5SJ23DWNZJYDO2MPJJDYXQQER5QO";
const RPC = "https://soroban-testnet.stellar.org";
const STROOPS = BigInt(1000000);

type Step = { label: string; hash: string };

export default function InstantDemo() {
  const [steps, setSteps] = useState<Step[]>([]);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function run(mode: "settle" | "refund") {
    setBusy(true);
    setSteps([]);
    try {
      const s = await import("@stellar/stellar-sdk");
      const server = new s.rpc.Server(RPC);
      const client = s.Keypair.random();
      const worker = s.Keypair.random();

      setStatus("Creating two throwaway Testnet accounts…");
      await Promise.all(
        [client, worker].map(async (k) => {
          const r = await fetch(
            `https://friendbot.stellar.org?addr=${k.publicKey()}`,
          );
          if (!r.ok)
            throw Error("Friendbot is unavailable. Try again shortly.");
        }),
      );

      const bytes = new TextEncoder().encode(
        `AgentEscrow instant demo ${new Date().toISOString()}`,
      );
      const digest = new Uint8Array(
        await crypto.subtle.digest("SHA-256", bytes),
      );
      const id = crypto.getRandomValues(new Uint8Array(32));
      const contract = new s.Contract(CONTRACT);
      const clientArg = new s.Address(client.publicKey()).toScVal();
      const bytesArg = (b: Uint8Array) => s.nativeToScVal(b, { type: "bytes" });

      async function send(
        label: string,
        signer: typeof client,
        method: string,
        args: ReturnType<typeof bytesArg>[],
      ) {
        setStatus(`${label}…`);
        const account = await server.getAccount(signer.publicKey());
        const tx = new s.TransactionBuilder(account, {
          fee: s.BASE_FEE,
          networkPassphrase: s.Networks.TESTNET,
        })
          .addOperation(contract.call(method, ...args))
          .setTimeout(60)
          .build();
        const prepared = await server.prepareTransaction(tx);
        prepared.sign(signer);
        const sent = await server.sendTransaction(prepared);
        if (sent.status !== "PENDING")
          throw Error(`${label} was not accepted (${sent.status}).`);
        const result = await server.pollTransaction(sent.hash, {
          attempts: 30,
        });
        setSteps((prev) => [...prev, { label, hash: sent.hash }]);
        if (result.status !== "SUCCESS")
          throw Error(`${label} not confirmed. Check the explorer link.`);
      }

      const wait = mode === "refund" ? 60 : 600;
      const deadline = BigInt(Math.floor(Date.now() / 1000)) + BigInt(wait);
      const field = (key: string, val: ReturnType<typeof bytesArg>) =>
        new s.xdr.ScMapEntry({ key: s.xdr.ScVal.scvSymbol(key), val });
      // Soroban struct fields must be in alphabetical order.
      const terms = s.xdr.ScVal.scvMap([
        field("amount", s.nativeToScVal(STROOPS, { type: "i128" })),
        field("review_deadline", s.nativeToScVal(deadline, { type: "u64" })),
        field("submit_deadline", s.nativeToScVal(deadline, { type: "u64" })),
        field("task_hash", bytesArg(digest)),
        field(
          "verification",
          s.xdr.ScVal.scvVec([
            s.xdr.ScVal.scvSymbol("HashMatch"),
            bytesArg(digest),
          ]),
        ),
        field("worker", new s.Address(worker.publicKey()).toScVal()),
      ]);

      await send("Fund escrow", client, "create", [
        clientArg,
        bytesArg(id),
        terms,
      ]);

      if (mode === "settle") {
        await send("Prove and pay the worker", worker, "prove", [
          clientArg,
          bytesArg(id),
          bytesArg(bytes),
        ]);
        setStatus("Settled. The contract paid the worker 0.1 Testnet XLM.");
      } else {
        setStatus("Waiting about 75 seconds for the deadline to pass…");
        await new Promise((done) => setTimeout(done, 75_000));
        await send("Refund the client", client, "refund_expired", [
          clientArg,
          bytesArg(id),
        ]);
        setStatus("Refunded. The 0.1 Testnet XLM went back to the client.");
      }
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "The demo could not finish.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section id="instant-demo" style={{ padding: "3rem 1.5rem" }}>
      <h2>Try the full escrow, no wallet needed</h2>
      <p>
        Runs on Stellar Testnet with temporary keys that stay in this tab and
        are discarded.
      </p>
      <p style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <button type="button" disabled={busy} onClick={() => run("settle")}>
          Fund and settle
        </button>
        <button type="button" disabled={busy} onClick={() => run("refund")}>
          Fund and refund
        </button>
      </p>
      <p role="status">{status}</p>
      <ol>
        {steps.map((step) => (
          <li key={step.hash}>
            <a
              href={`https://stellar.expert/explorer/testnet/tx/${step.hash}`}
              target="_blank"
              rel="noreferrer"
            >
              {step.label}: view transaction
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}
