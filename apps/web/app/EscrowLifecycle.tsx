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

import { useCallback, useEffect, useState } from "react";
import EscrowHistory from "./EscrowHistory";
import { indexAgreement } from "./escrow-history";
import {
  ACTION_KEY,
  type ActionReceipt,
  type Agreement,
  type EscrowAction,
  formatXlm,
  hex,
  importReference,
  nextAction,
  prepareAction,
  type Reference,
  readAgreement,
  reference,
  restoreAction,
  TESTNET_RPC,
  verifyReviewedSignature,
} from "./escrow-lifecycle";
import {
  DesktopNetworkMismatch,
  type ExecutionWallet,
  VARIAL_APP_LINK,
} from "./execution-wallet";
import type { FundingReceipt } from "./funding-status";
import SiteIcon from "./SiteIcon";

export default function EscrowLifecycle({
  receipt,
  artifact,
  digest,
  signer,
  enabled,
  busy,
  acquire,
  release,
  getWallet,
  onNetworkMismatch,
}: {
  receipt: FundingReceipt | null;
  artifact: string;
  digest: string;
  signer: string;
  enabled: boolean;
  busy: boolean;
  acquire: () => boolean;
  release: () => void;
  getWallet: () => ExecutionWallet | null;
  onNetworkMismatch: (network: string) => void;
}) {
  const [receiptName, setReceiptName] = useState("");
  const [importError, setImportError] = useState("");
  const [readingFile, setReadingFile] = useState(false);
  const [client, setClient] = useState("");
  const [id, setId] = useState("");
  const [agreement, setAgreement] = useState<Agreement | null>(null);
  const [actionReceipt, setActionReceipt] = useState<ActionReceipt | null>(
    null,
  );
  const [message, setMessage] = useState("");
  const [storageReady, setStorageReady] = useState(false);
  const [mobileSigning, setMobileSigning] = useState(false);
  const [indexMessage, setIndexMessage] = useState("");
  const syncIndex = useCallback(async (ref: Reference, txHash?: string) => {
    setIndexMessage("Saving verified public agreement…");
    try {
      const transactionIndexed = await indexAgreement(ref, txHash);
      setIndexMessage(
        txHash && !transactionIndexed
          ? "Agreement saved. Transaction hash could not be independently indexed."
          : "Public agreement saved to the recovery index.",
      );
    } catch {
      setIndexMessage(
        "Public index unavailable. Live escrow and local receipts are unaffected.",
      );
    }
  }, []);
  useEffect(() => {
    if (receipt?.fundingStatus === "confirmed")
      void syncIndex(receipt, receipt.hash);
  }, [receipt, syncIndex]);
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(ACTION_KEY);
      if (saved) {
        const r = restoreAction(saved);
        setActionReceipt(r);
        setClient(r.client);
        setId(r.id);
        setMessage(
          "Previous settlement/refund transaction restored. Recheck it before signing another action.",
        );
      }
      setStorageReady(true);
    } catch {
      setMessage(
        "Action receipt storage is unavailable or invalid. Read-only lookup remains available; signing is disabled.",
      );
    }
  }, []);
  const decision = agreement ? nextAction(agreement, signer, digest) : null;
  const hasPending = actionReceipt?.status === "pending";
  function updateInput(c: string, i: string, source = "") {
    setReceiptName(source);
    setImportError("");
    setClient(c);
    setId(i);
    setAgreement(null);
  }
  async function lookup(ref?: Reference, source = "") {
    if (!acquire()) return;
    setAgreement(null);
    setMessage("Reading the Testnet contract…");
    try {
      const target = ref
        ? reference(ref.client, ref.id)
        : reference(client, id);
      updateInput(target.client, target.id, source);
      setAgreement(await readAgreement(target));
      setMessage("Live contract record loaded. No transaction was signed.");
      void syncIndex(
        target,
        receipt?.fundingStatus === "confirmed" &&
          receipt.client === target.client &&
          receipt.id === target.id
          ? receipt.hash
          : undefined,
      );
    } catch (e) {
      setMessage(
        e instanceof Error ? e.message : "Unable to load this agreement.",
      );
    } finally {
      release();
    }
  }
  async function importFile(file: File) {
    setImportError("");
    if (file.size > 16384) {
      setImportError("Choose a JSON receipt of 16 KiB or less.");
      return;
    }
    setReadingFile(true);
    try {
      const ref = importReference(await file.text());
      await lookup(ref, file.name);
    } catch (error) {
      setImportError(
        error instanceof SyntaxError
          ? "Invalid JSON. Choose a downloaded escrow receipt."
          : error instanceof Error
            ? error.message
            : "Unable to read this receipt.",
      );
    } finally {
      setReadingFile(false);
    }
  }
  async function reconcile(
    saved: ActionReceipt,
    server: import("@stellar/stellar-sdk").rpc.Server,
  ) {
    try {
      const result = await server.getTransaction(saved.hash);
      if (result.status === "SUCCESS" || result.status === "FAILED") {
        setActionReceipt({
          ...saved,
          status: result.status === "SUCCESS" ? "confirmed" : "failed",
        });
        setMessage(
          result.status === "SUCCESS"
            ? `Action transaction confirmed on ledger ${result.ledger}.`
            : "Action failed on-chain. Check the latest escrow state before retrying.",
        );
        try {
          setReceiptName("");
          setClient(saved.client);
          setId(saved.id);
          setAgreement(await readAgreement(saved));
          void syncIndex(
            saved,
            result.status === "SUCCESS" ? saved.hash : undefined,
          );
        } catch {
          setAgreement(null);
        }
        return true;
      }
    } catch {}
    return false;
  }
  async function checkAction() {
    if (!actionReceipt || !acquire()) return;
    const saved = actionReceipt;
    setMessage("Checking the original action hash…");
    try {
      const { rpc } = await import("@stellar/stellar-sdk");
      if (!(await reconcile(saved, new rpc.Server(TESTNET_RPC))))
        setMessage(
          "Confirmation still pending or unavailable. Do not submit another action for this receipt yet.",
        );
    } catch {
      setMessage("RPC unavailable. The original action remains pending.");
    } finally {
      release();
    }
  }
  async function perform(action: EscrowAction) {
    if (!agreement || !enabled || actionReceipt || !storageReady || !acquire())
      return;
    setMessage("Rechecking the agreement and simulating the action…");
    try {
      const wallet = getWallet();
      if (!wallet || wallet.address !== signer)
        throw Error("Connect the correct Testnet wallet first.");
      const ref = reference(agreement.client, agreement.id);
      const { s, server, prepared, latest } = await prepareAction(
        ref,
        action,
        wallet,
        artifact,
      );
      setAgreement(latest);
      setMessage(
        `Review ${action === "prove" ? "proof settlement" : "refund"} in your wallet. Maximum network fee: ${formatXlm(String(prepared.fee))} Testnet XLM.`,
      );
      setMobileSigning(wallet.kind === "mobile");
      const signedXdr = await wallet.sign(prepared.toXDR());
      setMobileSigning(false);
      await wallet.validate();
      const signed = verifyReviewedSignature(
        s,
        prepared,
        signedXdr,
        wallet.address,
      );
      const saved: ActionReceipt = {
        ...ref,
        action,
        hash: hex(prepared.hash()),
        status: "pending",
      };
      sessionStorage.setItem(ACTION_KEY, JSON.stringify(saved));
      setActionReceipt(saved);
      setMessage("Submitting reviewed Testnet action…");
      try {
        const sent = await server.sendTransaction(signed);
        if (sent.status !== "PENDING" && sent.status !== "DUPLICATE") {
          setMessage(
            `Submission status ${sent.status}. Recheck the saved action before retrying.`,
          );
          return;
        }
      } catch {
        setMessage(
          "Submission outcome unknown. Recheck the original action hash before retrying.",
        );
        return;
      }
      for (let i = 0; i < 30; i++) {
        if (await reconcile(saved, server)) return;
        await new Promise((resolve) => setTimeout(resolve, 2000));
      }
      setMessage(
        "Action confirmation pending. Recheck the original transaction below.",
      );
    } catch (e) {
      if (e instanceof DesktopNetworkMismatch)
        onNetworkMismatch(e.reportedNetwork);
      setMessage(
        e instanceof Error ? e.message : "Action failed before submission.",
      );
    } finally {
      setMobileSigning(false);
      release();
    }
  }
  function clearAction() {
    if (busy || !actionReceipt || hasPending) return;
    try {
      sessionStorage.removeItem(ACTION_KEY);
      setActionReceipt(null);
    } catch {
      setMessage("Could not clear the saved action receipt.");
    }
  }
  return (
    <section
      className="live-controls live-lifecycle"
      aria-labelledby="lifecycle-title"
      id="escrow-lifecycle"
    >
      <div className="lifecycle-header">
        <div>
          <p className="dark-eyebrow">
            <SiteIcon name="release" size={18} /> Escrow workspace
          </p>
          <h4 id="lifecycle-title">From funded to final.</h4>
          <p>
            Open any agreement on this deployed Testnet contract. Verify its
            state, deliver proof as the worker, or recover expired funds as the
            client.
          </p>
        </div>
        <a
          href={`https://stellar.expert/explorer/testnet/contract/CBRF7KGWEL65M5VZ2HZ2SZKMYB3B5SJ23DWNZJYDO2MPJJDYXQQER5QO`}
          target="_blank"
          rel="noreferrer"
        >
          Contract explorer <SiteIcon name="external" size={16} />
        </a>
      </div>
      <div className="lifecycle-grid">
        <div className="lifecycle-lookup">
          {receipt && receipt.fundingStatus !== "failed" && (
            <button
              type="button"
              className="live-secondary lifecycle-use-receipt"
              disabled={busy}
              onClick={() => lookup(receipt)}
            >
              <SiteIcon name="proof" size={18} /> Load funding receipt
            </button>
          )}
          <label htmlFor="lifecycle-client">Client public G-address</label>
          <input
            id="lifecycle-client"
            value={client}
            disabled={busy}
            placeholder="G…"
            spellCheck={false}
            autoCapitalize="characters"
            onChange={(e) => updateInput(e.target.value, id)}
          />
          <label htmlFor="lifecycle-id">Escrow ID</label>
          <input
            id="lifecycle-id"
            value={id}
            disabled={busy}
            placeholder="64-character hexadecimal ID"
            spellCheck={false}
            autoCorrect="off"
            onChange={(e) => updateInput(client, e.target.value)}
          />
          <button
            className="live-fund"
            type="button"
            disabled={busy || !client.trim() || !id.trim()}
            onClick={() => lookup()}
          >
            <SiteIcon name="network" size={18} /> Read escrow on Testnet{" "}
            <SiteIcon name="arrow" size={18} />
          </button>
          <label className="lifecycle-import">
            <span className="receipt-action">
              <svg
                aria-hidden="true"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 15V3m-5 5 5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" />
              </svg>
              Choose file
            </span>
            <span
              className="receipt-details"
              id="receipt-details"
              aria-live="polite"
            >
              <bdi title={receiptName || undefined}>
                {readingFile
                  ? "Reading receipt…"
                  : receiptName || "Import receipt"}
              </bdi>
              <span>JSON · Max 16 KiB</span>
            </span>
            <input
              type="file"
              accept=".json,application/json"
              aria-label="Choose file to import an escrow receipt"
              aria-describedby="receipt-details"
              disabled={busy || readingFile}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void importFile(file);
                e.target.value = "";
              }}
            />
          </label>
          {importError && (
            <p className="receipt-error" role="alert">
              {importError}
            </p>
          )}
        </div>
        <div className="lifecycle-record">
          {agreement ? (
            <>
              <div className="lifecycle-status">
                <span>
                  <SiteIcon
                    name={
                      agreement.status === "Settled"
                        ? "proof"
                        : agreement.status === "Expired"
                          ? "release"
                          : "lock"
                    }
                    size={20}
                  />{" "}
                  {agreement.status === "Expired"
                    ? "Refunded"
                    : agreement.status}
                </span>
                <small>Ledger {agreement.ledger}</small>
              </div>
              <div className="lifecycle-amount">
                <small>Agreement amount</small>
                <strong>
                  {formatXlm(agreement.amount)} <span>XLM</span>
                </strong>
              </div>
              <div className="lifecycle-roles">
                <span>
                  Client<code>{agreement.client}</code>
                </span>
                <span>
                  Worker<code>{agreement.worker}</code>
                </span>
              </div>
              <div className="live-commitment">
                <span>Exact public commitment</span>
                <code>{agreement.commitment ?? "Attested verification"}</code>
              </div>
              <p>
                Deadline:{" "}
                {new Date(
                  (agreement.status === "Submitted"
                    ? agreement.reviewDeadline
                    : agreement.submitDeadline) * 1000,
                ).toLocaleString()}{" "}
                · Ledger time:{" "}
                {new Date(agreement.ledgerTime * 1000).toLocaleTimeString()}
              </p>
              <p className="lifecycle-guidance">{decision?.message}</p>
              {!enabled && (
                <p>
                  Enable Testnet execution above to connect a signing wallet.
                </p>
              )}
              {decision?.action && (
                <button
                  type="button"
                  className="live-fund"
                  disabled={
                    !enabled || busy || !!actionReceipt || !storageReady
                  }
                  onClick={() => perform(decision.action as EscrowAction)}
                >
                  <SiteIcon
                    name={decision.action === "prove" ? "proof" : "release"}
                    size={19}
                  />{" "}
                  {decision.action === "prove"
                    ? "Prove & settle"
                    : "Refund expired escrow"}
                </button>
              )}
              {decision?.action && actionReceipt && !hasPending && (
                <p>
                  Download and clear the earlier action receipt before starting
                  another action.
                </p>
              )}
              {decision?.action === "prove" && (
                <p>
                  Proof publishes your exact artifact bytes on-chain. Never use
                  secrets or private data.
                </p>
              )}
              <button
                type="button"
                className="live-secondary"
                disabled={busy}
                onClick={() => lookup(agreement)}
              >
                <SiteIcon name="refresh" size={17} /> Refresh ledger state
              </button>
            </>
          ) : (
            <div className="lifecycle-empty">
              <SiteIcon name="network" size={38} />
              <strong>No agreement loaded</strong>
              <p>
                Enter its public reference or import the receipt. Lookup
                requires no wallet, signature or fee.
              </p>
            </div>
          )}
        </div>
      </div>
      {agreement && (
        <button
          type="button"
          className="live-secondary"
          disabled={busy}
          onClick={() => void syncIndex(agreement)}
        >
          <SiteIcon name="refresh" size={17} /> Save live agreement to index
        </button>
      )}
      {indexMessage && (
        <p role="status" className="live-status">
          {indexMessage}
        </p>
      )}
      <EscrowHistory
        signer={signer}
        busy={busy}
        onOpen={(ref) => void lookup(ref)}
      />
      {mobileSigning && (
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
      {message && (
        <p role="status" aria-live="polite" className="live-status">
          {message}
        </p>
      )}
      {actionReceipt && (
        <div className="live-receipt">
          <strong>
            <SiteIcon
              name={actionReceipt.status === "confirmed" ? "proof" : "clock"}
              size={18}
            />{" "}
            {actionReceipt.action === "prove" ? "Proof settlement" : "Refund"} ·{" "}
            {actionReceipt.status}
          </strong>
          <code>{actionReceipt.hash}</code>
          <a
            href={`https://stellar.expert/explorer/testnet/tx/${actionReceipt.hash}`}
            target="_blank"
            rel="noreferrer"
          >
            Inspect action on StellarExpert{" "}
            <SiteIcon name="external" size={16} />
          </a>
          <button
            type="button"
            className="live-secondary"
            disabled={busy || !hasPending}
            onClick={checkAction}
          >
            <SiteIcon name="refresh" size={17} /> Recheck action transaction
          </button>
          <button
            type="button"
            className="live-secondary"
            onClick={() => {
              const url = URL.createObjectURL(
                new Blob([JSON.stringify(actionReceipt, null, 2)], {
                  type: "application/json",
                }),
              );
              const a = document.createElement("a");
              a.href = url;
              a.download = "agentescrow-action-receipt.json";
              a.click();
              setTimeout(() => URL.revokeObjectURL(url), 1000);
            }}
          >
            <SiteIcon name="download" size={17} /> Download action receipt
          </button>
          {!hasPending && (
            <button
              className="live-secondary"
              type="button"
              disabled={busy}
              onClick={clearAction}
            >
              Clear saved action
            </button>
          )}
        </div>
      )}
    </section>
  );
}
