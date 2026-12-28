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

import type { EscrowStatus, Reference } from "./escrow-lifecycle";

export type SavedAgreement = Reference & {
  worker: string;
  amount: string;
  status: EscrowStatus;
  ledger: number;
  observedAt: string;
  lastTransaction: string | null;
};

export async function indexAgreement(ref: Reference, txHash?: string) {
  const response = await fetch("/api/stellar/escrows/observe", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ client: ref.client, id: ref.id, txHash }),
    signal: AbortSignal.timeout(20000),
    cache: "no-store",
  });
  if (!response.ok) throw Error("Public index unavailable.");
  const data = await response.json();
  if (data.indexed !== true) throw Error("Index could not confirm storage.");
  return data.transactionIndexed === true;
}

export async function searchHistory(
  address: string,
): Promise<SavedAgreement[]> {
  const { StrKey } = await import("@stellar/stellar-sdk");
  if (!StrKey.isValidEd25519PublicKey(address))
    throw Error("Enter a valid public Stellar G-address.");
  const response = await fetch(
    `/api/stellar/escrows?address=${encodeURIComponent(address)}&limit=25`,
    { cache: "no-store", signal: AbortSignal.timeout(10000) },
  );
  if (!response.ok)
    throw Error("Public index unavailable. Live lookup still works.");
  const data = await response.json();
  if (!Array.isArray(data.agreements)) throw Error("Invalid index response.");
  return data.agreements;
}
