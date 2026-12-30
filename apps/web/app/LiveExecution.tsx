/*
 *  ╔══════════════════════════════════════════════════════════════════╗
 *  ║                                                                  ║
 *  ║   ███╗   ███╗ █████╗ ███╗   ██╗██╗   ██╗                         ║
 *  ║   ████╗ ████║██╔══██╗████╗  ██║██║   ██║                         ║
 *  ║   ██╔████╔██║███████║██╔██╗ ██║██║   ██║                         ║
 *  ║   ██║╚██╔╝██║██╔══██║██║╚██╗██║██║   ██║                         ║
 *  ║   ██║ ╚═╝ ██║██║  ██║██║ ╚████║╚██████╔╝                         ║
 *  ║   ╚═╝     ╚═╝╚═╝  ╚═╝╚═╝  ╚═══╝ ╚═════╝                          ║
 *  ║                                                                  ║
 *  ║                    PERSONAL PORTFOLIO                            ║
 *  ║                    Designed & Developed                          ║
 *  ║                                                                  ║
 *  ╠══════════════════════════════════════════════════════════════════╣
 *  ║                                                                  ║
 *  ║  AUTHOR    : Manu Bharadwaj                                      ║
 *  ║  GITHUB    : https://github.com/Manu577228                       ║
 *  ║  YOUTUBE   : https://www.youtube.com/@code-with-Bharadwaj        ║
 *  ║  PORTFOLIO : https://manu-bharadwaj-portfolio.vercel.app/        ║
 *  ║                                                                  ║
 *  ║  © 2026 Manu Bharadwaj. All rights reserved.                     ║
 *  ║                                                                  ║
 *  ╚══════════════════════════════════════════════════════════════════╝
 */

"use client";

import { QRCodeSVG } from "qrcode.react";
import { useEffect, useRef, useState } from "react";
import EscrowLifecycle from "./EscrowLifecycle";
import { formatXlm, verifyReviewedSignature } from "./escrow-lifecycle";
import {
  connectDesktop,
  connectMobile,
  DesktopNetworkMismatch,
  type ExecutionWallet,
  mobileConfigured,
  VARIAL_APP_LINK,
  varialPairingLink,
} from "./execution-wallet";
import {
  type FundingReceipt,
  observeFunding,
  RECEIPT_KEY,
  restoreReceipt,
} from "./funding-status";
import SiteIcon from "./SiteIcon";

const ID = "CBRF7KGWEL65M5VZ2HZ2SZKMYB3B5SJ23DWNZJYDO2MPJJDYXQQER5QO";
const RPC = "https://soroban-testnet.stellar.org";
const hex = (a: Uint8Array) =>
  Array.from(a, (b) => b.toString(16).padStart(2, "0")).join("");
const fundingLabels = {
  pending: "Funding pending",
  confirmed: "Funding confirmed",
  failed: "Funding failed",
};
const graduations = Array.from({ length: 100 }, (_, i) => i);
const caseLayers = Array.from({ length: 15 }, (_, i) => i);

function CustodyDial({
  funding,
}: {
  funding?: FundingReceipt["fundingStatus"];
}) {
  const [paused, setPaused] = useState(false);
  const icon =
    funding === "confirmed"
      ? "proof"
      : funding === "failed"
        ? "close"
        : funding === "pending"
          ? "clock"
          : "lock";
  return (
    <div className="live-visual" data-funding={funding} data-paused={paused}>
      <div className="dial-stage" aria-hidden="true">
        <div className="dial-case">
          {caseLayers.map((i) => (
            <div
              className="dial-rim"
              key={i}
              style={{ transform: `translateZ(${-i * 1.5}px)` }}
            />
          ))}
          <div className="dial-bezel" />
          <div className="dial-scale">
            <svg viewBox="-100 -100 200 200" aria-hidden="true">
              {graduations.map((i) => (
                <g key={i} transform={`rotate(${i * 3.6})`}>
                  <path
                    d={i % 5 === 0 ? "M0 -95v10" : "M0 -95v5"}
                    stroke="currentColor"
                    strokeWidth={i % 5 === 0 ? 1.6 : 0.65}
                  />
                  {i % 10 === 0 && (
                    <text x="0" y="-72" fill="currentColor" textAnchor="middle">
                      {String(i).padStart(2, "0")}
                    </text>
                  )}
                </g>
              ))}
            </svg>
          </div>
          <div className="dial-hub">
            <svg
              viewBox="-60 -60 120 120"
              fill="none"
              stroke="currentColor"
              strokeWidth="7.5"
              aria-hidden="true"
            >
              <g transform="rotate(-28)">
                <path d="M-36 -7 A37 37 0 0 1 36 -7 M-51 -7 H51 M36 7 A37 37 0 0 1 -36 7 M-51 7 H51" />
              </g>
            </svg>
          </div>
        </div>
      </div>
      <span className="dial-status">
        <SiteIcon name={icon} size={16} />
        {funding ? fundingLabels[funding] : "Conditional custody"}
      </span>
      <button
        className="dial-control"
        type="button"
        aria-label={paused ? "Play vault animation" : "Pause vault animation"}
        onClick={() => setPaused(!paused)}
      >
        <SiteIcon name={paused ? "play" : "pause"} size={16} />
      </button>
    </div>
  );
}

export default function LiveExecution({
  digest,
  artifact,
}: {
  digest: string;
  artifact: string;
}) {
  const [enabled, setEnabled] = useState(false),
    [client, setClient] = useState(""),
    [worker, setWorker] = useState(""),
    [status, setStatus] = useState(""),
    [busy, setBusy] = useState(false),
    [receipt, setReceipt] = useState<FundingReceipt | null>(null);
  const [receiptStorageReady, setReceiptStorageReady] = useState(false);
  const [kind, setKind] = useState<ExecutionWallet["kind"] | null>(null);
  const [pairing, setPairing] = useState("");
  const [networkIssue, setNetworkIssue] = useState<string | null>(null);
  const [connectingMobile, setConnectingMobile] = useState(false);
  const [signingMobile, setSigningMobile] = useState(false);
  const wallet = useRef<ExecutionWallet | null>(null);
  const lock = useRef(false);
  const connection = useRef<AbortController | null>(null);
  useEffect(() => () => connection.current?.abort(), []);
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(RECEIPT_KEY);
      if (saved) {
        setReceipt(restoreReceipt(saved));
        setStatus(
          "Previous Testnet receipt restored. Recheck the transaction before starting a new agreement.",
        );
      }
      setReceiptStorageReady(true);
    } catch {
      setStatus(
        "Receipt storage unavailable or invalid. Funding is disabled to avoid losing a transaction record.",
      );
    }
  }, []);
  function acquire() {
    if (lock.current) return false;
    lock.current = true;
    setBusy(true);
    return true;
  }
  function release() {
    lock.current = false;
    setBusy(false);
  }
  function invalidateNetwork(network: string) {
    wallet.current = null;
    setClient("");
    setKind(null);
    setNetworkIssue(network);
    setStatus("");
  }
  async function connect(mode: "desktop" | "mobile") {
    if (lock.current || !enabled || !receiptStorageReady) return;
    lock.current = true;
    setBusy(true);
    setPairing("");
    setNetworkIssue(null);
    setStatus(
      mode === "desktop"
        ? "Checking desktop wallet and network…"
        : "Opening secure Testnet pairing…",
    );
    const controller = new AbortController();
    connection.current = controller;
    setConnectingMobile(mode === "mobile");
    try {
      const previous = wallet.current;
      wallet.current = null;
      setClient("");
      setKind(null);
      if (previous) await previous.disconnect();
      const next =
        mode === "desktop"
          ? await connectDesktop()
          : await connectMobile((uri) => {
              setPairing(uri);
              setStatus(
                "Pairing ready. Scan the QR with Varial on your phone, or open Varial directly if browsing on mobile.",
              );
            }, controller.signal);
      if (controller.signal.aborted) {
        await next.disconnect();
        throw Error("Connection cancelled.");
      }
      wallet.current = next;
      setClient(next.address);
      setKind(next.kind);
      setStatus("Testnet wallet connected.");
    } catch (e) {
      if (e instanceof DesktopNetworkMismatch) {
        setNetworkIssue(e.reportedNetwork);
        setStatus("");
      } else {
        setStatus(e instanceof Error ? e.message : "Wallet unavailable.");
      }
    } finally {
      connection.current = null;
      setConnectingMobile(false);
      setPairing("");
      lock.current = false;
      setBusy(false);
    }
  }
  async function disconnect() {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    const active = wallet.current;
    wallet.current = null;
    setClient("");
    setKind(null);
    setNetworkIssue(null);
    try {
      if (active) await active.disconnect();
      setStatus("Wallet disconnected. Read-only lab remains available.");
    } catch {
      setStatus(
        "Local wallet disconnected. Revoke any remaining WalletConnect session in your wallet.",
      );
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  function openVarial() {
    try {
      const link = varialPairingLink(pairing);
      setStatus(
        "Approve the Testnet connection in Varial, then return to this page.",
      );
      window.location.href = link;
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "Could not open Varial.");
    }
  }
  async function copyPairing() {
    try {
      await navigator.clipboard.writeText(pairing);
      setStatus(
        "Pairing link copied. Use it in a compatible wallet, or scan the QR on another device.",
      );
    } catch {
      setStatus("Select and copy the pairing link below manually.");
    }
  }
  async function fund() {
    if (lock.current || receipt || !enabled || !receiptStorageReady) return;
    lock.current = true;
    setBusy(true);
    setStatus("Validating agreement…");
    try {
      const s = await import("@stellar/stellar-sdk");
      const recipient = worker.trim();
      if (
        !s.StrKey.isValidEd25519PublicKey(client) ||
        !s.StrKey.isValidEd25519PublicKey(recipient) ||
        recipient === client
      )
        throw Error("Enter a distinct valid worker G-address.");
      const bytes = new TextEncoder().encode(artifact);
      if (
        !bytes.length ||
        bytes.length > 4096 ||
        !/^[a-f0-9]{64}$/.test(digest) ||
        hex(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes))) !==
          digest
      )
        throw Error(
          "Generate a commitment for 1–4096 public artifact bytes first.",
        );
      const active = wallet.current;
      if (!active || active.address !== client)
        throw Error("Wallet disconnected. Reconnect.");
      await active.validate();
      const server = new s.rpc.Server(RPC);
      const account = await server
        .getAccount(client)
        .catch((error: unknown) => {
          if (error instanceof Error && /not found/i.test(error.message))
            throw Error(
              "Client not activated on Testnet. Use Fund client via Friendbot below, then retry.",
            );
          throw error;
        });
      await server.getAccount(recipient).catch((error: unknown) => {
        if (error instanceof Error && /not found/i.test(error.message))
          throw Error(
            "Worker not activated on Testnet. Fund the worker via Friendbot, then retry.",
          );
        throw error;
      });
      const contract = new s.Contract(ID);
      const make = (op: ReturnType<typeof contract.call>) =>
        new s.TransactionBuilder(account, {
          fee: s.BASE_FEE,
          networkPassphrase: s.Networks.TESTNET,
        })
          .addOperation(op)
          .setTimeout(300)
          .build();
      const asset = await server.simulateTransaction(
        make(contract.call("asset")),
      );
      if (
        s.rpc.Api.isSimulationError(asset) ||
        !asset.result?.retval ||
        s.scValToNative(asset.result.retval) !==
          s.Asset.native().contractId(s.Networks.TESTNET)
      )
        throw Error("Unable to verify native Testnet XLM asset.");
      const response = await fetch(
        "https://horizon-testnet.stellar.org/ledgers?order=desc&limit=1",
        { cache: "no-store" },
      );
      if (!response.ok) throw Error("Testnet ledger unavailable.");
      const ledger = await response.json();
      const ledgerTime =
        Date.parse(ledger._embedded?.records?.[0]?.closed_at) / 1000;
      if (!Number.isFinite(ledgerTime) || ledgerTime <= 0)
        throw Error("RPC ledger time unavailable.");
      const deadline = Math.floor(ledgerTime) + 600;
      const id = crypto.getRandomValues(new Uint8Array(32));
      const commitment = Uint8Array.from(digest.match(/.{2}/g) ?? [], (v) =>
        parseInt(v, 16),
      );
      const task = new Uint8Array(
        await crypto.subtle.digest(
          "SHA-256",
          new TextEncoder().encode("AgentEscrow browser funding / " + digest),
        ),
      );
      const x = s.xdr;
      const symbol = (v: string) => x.ScVal.scvSymbol(v);
      const fields = {
        amount: s.nativeToScVal(BigInt(1000000), { type: "i128" }),
        review_deadline: s.nativeToScVal(BigInt(deadline), { type: "u64" }),
        submit_deadline: s.nativeToScVal(BigInt(deadline), { type: "u64" }),
        task_hash: x.ScVal.scvBytes(task),
        verification: x.ScVal.scvVec([
          symbol("HashMatch"),
          x.ScVal.scvBytes(commitment),
        ]),
        worker: s.Address.fromString(recipient).toScVal(),
      };
      const terms = x.ScVal.scvMap(
        Object.entries(fields)
          .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
          .map(([key, val]) => new x.ScMapEntry({ key: symbol(key), val })),
      );
      const freshAccount = await server.getAccount(client);
      const tx = new s.TransactionBuilder(freshAccount, {
        fee: s.BASE_FEE,
        networkPassphrase: s.Networks.TESTNET,
      })
        .addOperation(
          contract.call(
            "create",
            s.Address.fromString(client).toScVal(),
            x.ScVal.scvBytes(id),
            terms,
          ),
        )
        .setTimeout(300)
        .build();
      setStatus("Simulating contract funding…");
      const sim = await server.simulateTransaction(tx);
      if (s.rpc.Api.isSimulationError(sim))
        throw Error("Simulation rejected: " + sim.error);
      const prepared = s.rpc.assembleTransaction(tx, sim).build();
      setStatus(
        active.kind === "mobile"
          ? `Approve 0.1 Testnet XLM plus up to ${formatXlm(String(prepared.fee))} XLM network fees in Varial, then return here.`
          : `Review 0.1 Testnet XLM plus up to ${formatXlm(String(prepared.fee))} XLM network fees in your desktop wallet.`,
      );
      setSigningMobile(active.kind === "mobile");
      const signedXdr = await active.sign(prepared.toXDR());
      setSigningMobile(false);
      await active.validate();
      const finalTx = verifyReviewedSignature(
        s,
        prepared,
        signedXdr,
        active.address,
      );
      const hash = hex(prepared.hash());
      const pending = {
        hash,
        id: hex(id),
        client,
        worker: recipient,
        deadline,
        commitment: digest,
        wallet: active.kind,
        fundingStatus: "pending" as const,
      };
      sessionStorage.setItem(RECEIPT_KEY, JSON.stringify(pending));
      setReceipt(pending);
      setStatus("Submitting signed transaction…");
      try {
        const sent = await server.sendTransaction(finalTx);
        if (sent.status !== "PENDING" && sent.status !== "DUPLICATE") {
          setStatus(
            "Submission status: " +
              sent.status +
              ". Check the saved transaction before retrying.",
          );
          return;
        }
      } catch {
        setStatus(
          "Submission outcome unknown. Check the saved transaction before retrying.",
        );
        return;
      }
      setStatus("Submitted. Waiting for ledger confirmation…");
      for (let i = 0; i < 45; i++) {
        const observation = await observeFunding(() =>
          server.getTransaction(hash),
        );
        if (observation.status !== "pending") {
          setReceipt({ ...pending, fundingStatus: observation.status });
          setStatus(observation.message);
          return;
        }
        await new Promise((r) => setTimeout(r, 2000));
      }
      setStatus(
        "Confirmation pending. Recheck the transaction below or inspect it in StellarExpert.",
      );
    } catch (e) {
      if (e instanceof DesktopNetworkMismatch) {
        wallet.current = null;
        setClient("");
        setKind(null);
        setNetworkIssue(e.reportedNetwork);
        setStatus("");
      } else {
        setStatus(e instanceof Error ? e.message : "Funding failed.");
      }
    } finally {
      setSigningMobile(false);
      lock.current = false;
      setBusy(false);
    }
  }
  async function recheck() {
    if (lock.current || !receipt || receipt.fundingStatus !== "pending") return;
    lock.current = true;
    setBusy(true);
    setStatus("Checking the original transaction…");
    try {
      const s = await import("@stellar/stellar-sdk");
      const server = new s.rpc.Server(RPC);
      const observation = await observeFunding(() =>
        server.getTransaction(receipt.hash),
      );
      setReceipt({ ...receipt, fundingStatus: observation.status });
      setStatus(observation.message);
    } catch {
      setStatus(
        "RPC unavailable. The original transaction remains pending; try checking again.",
      );
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  function resetAgreement() {
    if (lock.current || !receipt || receipt.fundingStatus === "pending") return;
    try {
      sessionStorage.removeItem(RECEIPT_KEY);
    } catch {
      setStatus(
        "Unable to clear the saved receipt. No new transaction was submitted.",
      );
      return;
    }
    setReceipt(null);
    setWorker("");
    setStatus("Ready for a new Testnet agreement.");
  }
  return (
    <section
      className="live-execution"
      id="live-execution"
      aria-labelledby="execution-title"
    >
      <div className="live-grid">
        <div className="live-intro">
          <p className="dark-eyebrow">
            <SiteIcon name="wallet" size={19} /> Optional Testnet execution
          </p>
          <h3 id="execution-title">
            Real work.
            <br />
            <em>Real execution.</em>
          </h3>
          <p>
            Lock XLM on Stellar Testnet. The agent gets paid when the file
            matches your commitment. If the deadline passes without payment, you
            can claim a refund.
          </p>
          <a className="live-workspace-link" href="#escrow-lifecycle">
            <SiteIcon name="network" size={18} /> Open an existing agreement{" "}
            <SiteIcon name="arrow" size={18} />
          </a>
          <div className="live-terms">
            <span>
              <SiteIcon name="wallet" size={18} /> <strong>0.1 XLM</strong>{" "}
              Testnet
            </span>
            <span>
              <SiteIcon name="clock" size={18} /> <strong>10 min</strong>{" "}
              deadline
            </span>
          </div>
        </div>
        <CustodyDial funding={receipt?.fundingStatus} />
        <div className="live-controls">
          <label className="live-toggle">
            <input
              type="checkbox"
              role="switch"
              aria-checked={enabled}
              aria-label="Enable optional Testnet execution"
              checked={enabled}
              disabled={busy}
              onChange={(e) => setEnabled(e.target.checked)}
            />
            <span className="toggle-copy">
              <strong>Enable Testnet execution</strong>
              <small>
                {enabled ? "Wallet connection available" : "Read-only mode"}
              </small>
            </span>
            <span className="switch-track" aria-hidden="true">
              <span />
            </span>
          </label>
          <p className="live-safety">
            <SiteIcon name="info" size={17} /> Testnet only. No Mainnet support.
            Funding is experimental.
          </p>
          {enabled && (
            <>
              <div className="live-wallet-grid">
                <button
                  type="button"
                  className="live-wallet-option"
                  disabled={busy || !receiptStorageReady}
                  onClick={() => connect("desktop")}
                >
                  <SiteIcon name="desktop" size={25} />
                  <span>
                    <strong>Desktop wallet</strong>
                    <small>Freighter / Varial extension</small>
                  </span>
                  <SiteIcon
                    name="external"
                    size={16}
                    className="live-wallet-arrow"
                  />
                </button>
                <button
                  type="button"
                  className="live-wallet-option"
                  disabled={!mobileConfigured || busy || !receiptStorageReady}
                  onClick={() => connect("mobile")}
                >
                  <SiteIcon name="mobile" size={25} />
                  <span>
                    <strong>Mobile wallet</strong>
                    <small>
                      {mobileConfigured
                        ? "WalletConnect / Varial"
                        : "Configuration required"}
                    </small>
                  </span>
                  <SiteIcon
                    name="external"
                    size={16}
                    className="live-wallet-arrow"
                  />
                </button>
              </div>
              {networkIssue !== null && (
                <div className="live-network-recovery">
                  <div
                    role="status"
                    aria-live="polite"
                    className="live-network-message"
                  >
                    <strong>
                      <SiteIcon name="lock" size={19} /> Switch to Testnet
                    </strong>
                    <div className="live-network-comparison">
                      <div>
                        <small>Wallet network</small>
                        <span className="live-network-current">
                          {networkIssue}
                        </span>
                      </div>
                      <SiteIcon name="arrow" size={18} />
                      <div>
                        <small>Required network</small>
                        <span>Stellar Testnet</span>
                      </div>
                    </div>
                    <p>
                      Funding is blocked. This attempt did not submit a
                      transaction.
                    </p>
                  </div>
                  <ol>
                    <li>Open your Freighter / Varial browser extension.</li>
                    <li>
                      In settings or the network selector, choose Testnet.
                    </li>
                    <li>Return here and check the connection again.</li>
                  </ol>
                  <button
                    type="button"
                    className="live-secondary"
                    disabled={busy || !receiptStorageReady}
                    onClick={() => connect("desktop")}
                  >
                    <SiteIcon name="refresh" size={18} /> Recheck &amp; connect
                  </button>
                </div>
              )}
              {!mobileConfigured && (
                <p className="live-wallet-note">
                  Mobile pairing is not configured on this deployment. Desktop
                  signing and read-only verification remain available.
                </p>
              )}
              {mobileConfigured && (
                <p className="live-wallet-note">
                  Desktop: scan the QR with Varial on your phone. Mobile: open
                  Varial directly. Select Testnet first.
                </p>
              )}
              {connectingMobile && (
                <div className="live-pairing">
                  <div className="live-pairing-head">
                    <strong>
                      <SiteIcon name="lock" size={17} /> Secure pairing
                    </strong>
                    <span>Testnet</span>
                  </div>
                  {pairing && (
                    <>
                      <p>
                        <strong>Desktop → phone:</strong> Open Varial on your
                        phone, select Testnet, and scan this WalletConnect QR
                        code. Keep this desktop tab open until you approve the
                        connection.
                      </p>
                      <div className="live-qr">
                        <QRCodeSVG
                          value={pairing}
                          size={208}
                          level="M"
                          marginSize={4}
                          title="WalletConnect pairing QR code"
                        />
                      </div>
                      <p>
                        <strong>Already browsing on your phone?</strong> Use the
                        button below to open the wallet app directly.
                      </p>
                      <button
                        type="button"
                        className="live-native-open"
                        onClick={openVarial}
                      >
                        <SiteIcon name="wallet" size={20} />
                        <span>Open Varial Wallet on this phone</span>
                        <SiteIcon name="external" size={17} />
                      </button>
                      <details className="live-pairing-fallback">
                        <summary>Copy pairing URI (alternative)</summary>
                        <button
                          type="button"
                          className="live-secondary"
                          onClick={copyPairing}
                        >
                          <SiteIcon name="copy" size={17} /> Copy pairing link
                        </button>
                        <input
                          aria-label="WalletConnect pairing URI"
                          readOnly
                          value={pairing}
                          onFocus={(e) => e.target.select()}
                          spellCheck={false}
                        />
                        <p>
                          Paste this temporary URI into a compatible wallet if
                          QR scanning is unavailable. Never share the pairing
                          link.
                        </p>
                      </details>
                    </>
                  )}
                  <button
                    type="button"
                    className="live-secondary"
                    onClick={() => connection.current?.abort()}
                  >
                    <SiteIcon name="close" size={17} /> Cancel connection
                  </button>
                </div>
              )}
              <div className="live-connected">
                <span>
                  <SiteIcon name={client ? "check" : "wallet"} size={17} />
                  {client
                    ? kind === "mobile"
                      ? "WalletConnect / Testnet"
                      : "Freighter / Testnet"
                    : "No wallet connected"}
                </span>
                {client && (
                  <>
                    <code>{client}</code>
                    <a
                      href={`https://friendbot.stellar.org/?addr=${encodeURIComponent(client)}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Fund connected Testnet wallet via Friendbot{" "}
                      <SiteIcon name="external" size={14} />
                    </a>
                    <button
                      className="live-secondary"
                      type="button"
                      disabled={busy}
                      onClick={disconnect}
                    >
                      Disconnect
                    </button>
                  </>
                )}
              </div>
              <label htmlFor="live-worker">
                Worker public G-address <small>(different wallet)</small>
              </label>
              <input
                id="live-worker"
                value={worker}
                disabled={busy || !!receipt || !receiptStorageReady}
                onChange={(e) => setWorker(e.target.value)}
                placeholder="G…"
                spellCheck={false}
                autoCapitalize="characters"
                autoCorrect="off"
              />
              {/^G[A-Z2-7]{55}$/.test(worker.trim()) &&
                worker.trim() !== client && (
                  <a
                    href={`https://friendbot.stellar.org/?addr=${encodeURIComponent(worker.trim())}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Activate worker on Testnet with Friendbot{" "}
                    <SiteIcon name="external" size={14} />
                  </a>
                )}
              <div className="live-commitment">
                <span>
                  <SiteIcon name="hash" size={17} /> Artifact commitment
                </span>
                <code>{digest || "Generate in the proof lab above"}</code>
              </div>
              <p>
                Locks 0.1 Testnet XLM + network fees. Deadline: 10 minutes after
                current ledger time. Refund after expiry requires a separate
                contract call; not automatic.
              </p>
              <button
                type="button"
                className="live-fund"
                disabled={
                  busy ||
                  !client ||
                  !/^G[A-Z2-7]{55}$/.test(worker.trim()) ||
                  worker.trim() === client ||
                  !digest ||
                  !!receipt ||
                  !receiptStorageReady
                }
                onClick={fund}
              >
                <SiteIcon name="lock" size={19} /> Simulate &amp; fund escrow{" "}
                <SiteIcon name="arrow" size={19} />
              </button>
              {signingMobile && (
                <button
                  type="button"
                  className="live-native-open"
                  onClick={() => {
                    window.location.href = VARIAL_APP_LINK;
                  }}
                >
                  Open Varial to approve <SiteIcon name="external" size={17} />
                </button>
              )}
              <div className="live-wallet-links">
                <a
                  href="https://www.freighter.app/"
                  target="_blank"
                  rel="noreferrer"
                >
                  Get desktop wallet <SiteIcon name="external" size={14} />
                </a>
                <a
                  href="https://varialwallet.com/"
                  target="_blank"
                  rel="noreferrer"
                >
                  Get mobile wallet <SiteIcon name="external" size={14} />
                </a>
              </div>
            </>
          )}
          {status && (
            <p className="live-status" role="status" aria-live="polite">
              {status}
            </p>
          )}
          {receipt && (
            <div className="live-receipt">
              <strong>
                <SiteIcon
                  name={
                    receipt.fundingStatus === "confirmed"
                      ? "proof"
                      : receipt.fundingStatus === "failed"
                        ? "close"
                        : "clock"
                  }
                  size={19}
                />
                {receipt.fundingStatus === "confirmed"
                  ? "Confirmed funding"
                  : receipt.fundingStatus === "failed"
                    ? "Funding failed on-chain"
                    : "Transaction pending / unknown"}
              </strong>
              <code>{receipt.hash}</code>
              {receipt.fundingStatus === "pending" ? (
                <button
                  type="button"
                  className="live-secondary"
                  disabled={busy}
                  onClick={recheck}
                >
                  <SiteIcon name="refresh" size={17} /> Recheck transaction
                </button>
              ) : (
                <button
                  type="button"
                  className="live-secondary"
                  disabled={busy}
                  onClick={resetAgreement}
                >
                  Start new agreement
                </button>
              )}
              <a
                href={
                  "https://stellar.expert/explorer/testnet/tx/" + receipt.hash
                }
                target="_blank"
                rel="noreferrer"
              >
                View on StellarExpert <SiteIcon name="external" size={17} />
              </a>
              <code>Escrow ID: {receipt.id}</code>
              <code>Client: {receipt.client}</code>
              <code>Worker: {receipt.worker}</code>
              <code>Commitment: {receipt.commitment}</code>
              <p>Expiry: {new Date(receipt.deadline * 1000).toISOString()}</p>
              <button
                type="button"
                className="live-secondary"
                onClick={() => {
                  const blob = new Blob([JSON.stringify(receipt, null, 2)], {
                    type: "application/json",
                  });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = "agentescrow-testnet-receipt.json";
                  a.click();
                  setTimeout(() => URL.revokeObjectURL(url), 1000);
                }}
              >
                <SiteIcon name="download" size={17} /> Download receipt
              </button>
            </div>
          )}
        </div>
      </div>
      <EscrowLifecycle
        receipt={receipt}
        artifact={artifact}
        digest={digest}
        signer={client}
        enabled={enabled}
        busy={busy}
        acquire={acquire}
        release={release}
        getWallet={() => wallet.current}
        onNetworkMismatch={invalidateNetwork}
      />
    </section>
  );
}
