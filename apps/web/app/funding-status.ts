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

export type FundingStatus = "pending" | "confirmed" | "failed";

export type FundingObservation = {
  status: FundingStatus;
  message: string;
};

export async function observeFunding(
  getTransaction: () => Promise<{ status: string; ledger?: number }>,
): Promise<FundingObservation> {
  try {
    const result = await getTransaction();
    if (result.status === "SUCCESS") {
      return {
        status: "confirmed",
        message: `FUNDED / confirmed on ledger ${result.ledger}`,
      };
    }
    if (result.status === "FAILED") {
      return {
        status: "failed",
        message: "Transaction failed on-chain. No escrow was funded.",
      };
    }
    return {
      status: "pending",
      message:
        "Confirmation pending. Check this transaction before attempting another funding.",
    };
  } catch {
    return {
      status: "pending",
      message:
        "RPC status unavailable. Recheck this transaction, but do not fund again yet.",
    };
  }
}

export type FundingReceipt = {
  hash: string;
  id: string;
  client: string;
  worker: string;
  deadline: number;
  commitment: string;
  wallet: "desktop" | "mobile";
  fundingStatus: FundingStatus;
};

export const RECEIPT_KEY = "agentescrow-testnet-funding-v1";

export function restoreReceipt(raw: string): FundingReceipt {
  const data: unknown = JSON.parse(raw);
  if (!data || typeof data !== "object") throw Error("Invalid saved receipt");
  const receipt = data as Partial<FundingReceipt>;
  const validHash = (value: unknown) =>
    typeof value === "string" && /^[a-f0-9]{64}$/.test(value);
  const validAddress = (value: unknown) =>
    typeof value === "string" && /^G[A-Z2-7]{55}$/.test(value);
  if (
    !validHash(receipt.hash) ||
    !validHash(receipt.id) ||
    !validHash(receipt.commitment) ||
    !validAddress(receipt.client) ||
    !validAddress(receipt.worker) ||
    typeof receipt.deadline !== "number" ||
    !Number.isSafeInteger(receipt.deadline) ||
    receipt.deadline <= 0 ||
    receipt.deadline > 8640000000000 ||
    (receipt.wallet !== "desktop" && receipt.wallet !== "mobile")
  ) {
    throw Error("Invalid saved receipt");
  }
  return { ...(receipt as FundingReceipt), fundingStatus: "pending" };
}
