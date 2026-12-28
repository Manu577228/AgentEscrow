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

import aiEvidence from "../../../ai-settlement-evidence.json";
import { readAgreement, reference } from "../../../escrow-lifecycle";
import lifecycleEvidence from "../../../lifecycle-evidence.json";

export const dynamic = "force-dynamic";

type Check = {
  label: string;
  status: "verified" | "mismatch" | "unavailable";
  detail: string;
};

type RecordedTransaction = {
  label: string;
  hash: string;
  ledger: number;
};

const HORIZON = "https://horizon-testnet.stellar.org";

async function withTimeout<T>(work: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      work,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(Error("Read timed out")), 12000);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function verifyAgreement(): Promise<Check> {
  const label = "AI escrow state";
  try {
    const agreement = await withTimeout(
      readAgreement(reference(aiEvidence.client, aiEvidence.requestId)),
    );
    const matches =
      agreement.status === "Settled" &&
      agreement.worker === aiEvidence.worker &&
      agreement.amount === aiEvidence.amountStroops &&
      agreement.commitment === aiEvidence.artifactSha256;
    return {
      label,
      status: matches ? "verified" : "mismatch",
      detail: matches
        ? `Settled · worker, amount and commitment match · observed ledger ${agreement.ledger}`
        : "Live escrow state or terms differ from the recorded evidence.",
    };
  } catch {
    return {
      label,
      status: "unavailable",
      detail: "RPC read unavailable or agreement archived. No success assumed.",
    };
  }
}

async function verifyTransaction(tx: RecordedTransaction): Promise<Check> {
  try {
    const response = await fetch(`${HORIZON}/transactions/${tx.hash}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) throw Error("Transaction history unavailable");
    const value = await response.json();
    const matches =
      value.hash === tx.hash &&
      value.ledger === tx.ledger &&
      value.successful === true;
    return {
      label: tx.label,
      status: matches ? "verified" : "mismatch",
      detail: matches
        ? `Successful transaction · ledger ${tx.ledger}`
        : "Horizon transaction data differs from the recorded receipt.",
    };
  } catch {
    return {
      label: tx.label,
      status: "unavailable",
      detail: "Horizon history unavailable. Open the recorded explorer link.",
    };
  }
}

export async function GET() {
  const transactions = [
    ...aiEvidence.transactions,
    lifecycleEvidence.transactions[3],
  ];
  const checks = await Promise.all([
    verifyAgreement(),
    ...transactions.map(verifyTransaction),
  ]);
  return Response.json(
    {
      network: "testnet",
      contractId: aiEvidence.contractId,
      observedAt: new Date().toISOString(),
      checks,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
