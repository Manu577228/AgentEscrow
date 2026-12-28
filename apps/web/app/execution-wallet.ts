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

import type SignClient from "@walletconnect/sign-client";

const TESTNET_PASSPHRASE = "Test SDF Network ; September 2015";
const CHAIN = "stellar:testnet";
const SIGN_METHOD = "stellar_signXDR";
const PROJECT_ID =
  process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID?.trim() || "";
export const mobileConfigured = /^[0-9a-f]{32}$/i.test(PROJECT_ID);
export const VARIAL_APP_LINK = "freighterwallet://";
export function varialPairingLink(uri: string): string {
  if (!/^wc:[0-9a-f]{64}@2\?/i.test(uri))
    throw Error("Invalid WalletConnect pairing URI.");
  return VARIAL_APP_LINK + "wc?uri=" + encodeURIComponent(uri);
}
const cancelled = () => new Error("Connection cancelled.");

export type ExecutionWallet = {
  kind: "desktop" | "mobile";
  address: string;
  validate: () => Promise<void>;
  sign: (xdr: string) => Promise<string>;
  disconnect: () => Promise<void>;
};

export class DesktopNetworkMismatch extends Error {
  readonly reportedNetwork: string;

  constructor(network: unknown, passphrase: unknown) {
    super("Switch your desktop wallet to Stellar Testnet, then reconnect.");
    this.name = "DesktopNetworkMismatch";
    this.reportedNetwork =
      passphrase === "Public Global Stellar Network ; September 2015"
        ? "Mainnet (PUBLIC)"
        : typeof network === "string" && network.trim()
          ? network.trim().slice(0, 80)
          : "Unknown network";
  }
}

type DesktopApi = Pick<
  typeof import("@stellar/freighter-api"),
  | "isConnected"
  | "requestAccess"
  | "getNetworkDetails"
  | "getAddress"
  | "signTransaction"
>;

export async function connectDesktop(
  api?: DesktopApi,
): Promise<ExecutionWallet> {
  const f = api ?? (await import("@stellar/freighter-api"));
  const c = await f.isConnected();
  if (!c.isConnected)
    throw Error(
      "Desktop extension not detected. On iPhone or Android choose Mobile wallet.",
    );
  const a = await f.requestAccess();
  if (a.error || !a.address) throw Error("Wallet access declined.");
  const address = a.address;
  const validate = async () => {
    const n = await f.getNetworkDetails();
    if (n.error)
      throw Error(
        "Unable to read wallet network. Unlock your wallet and reconnect.",
      );
    if (n.networkPassphrase !== TESTNET_PASSPHRASE)
      throw new DesktopNetworkMismatch(n.network, n.networkPassphrase);
    const current = await f.getAddress();
    if (current.error || current.address !== address)
      throw Error("Wallet account changed. Reconnect.");
  };
  await validate();
  return {
    kind: "desktop",
    address,
    validate,
    sign: async (xdr) => {
      await validate();
      const signed = await f.signTransaction(xdr, {
        networkPassphrase: TESTNET_PASSPHRASE,
        address,
      });
      if (signed.error || !signed.signedTxXdr) throw Error("Signing declined.");
      return signed.signedTxXdr;
    },
    disconnect: async () => {},
  };
}

let clientPromise: Promise<SignClient> | undefined;
async function getWalletConnect() {
  if (!mobileConfigured)
    throw Error("Mobile WalletConnect requires a configured project ID.");
  if (!clientPromise) {
    clientPromise = import("@walletconnect/sign-client")
      .then(({ default: Client }) =>
        Client.init({
          projectId: PROJECT_ID,
          metadata: {
            name: "AgentEscrow",
            description:
              "Proof-to-Pay escrow on Stellar Testnet. No Mainnet transactions.",
            url: window.location.origin,
            icons: [
              window.location.origin +
                "/wallpapers/01-agent-economy-mobile.jpg",
            ],
          },
        }),
      )
      .catch((e) => {
        clientPromise = undefined;
        throw e;
      });
  }
  return clientPromise;
}

type Session = ReturnType<SignClient["session"]["get"]>;

export function testnetAddress(session: Session): string {
  const namespace = session.namespaces.stellar;
  if (
    !namespace ||
    session.expiry <= Math.floor(Date.now() / 1000) ||
    !namespace.methods.includes(SIGN_METHOD)
  )
    throw Error("Wallet session lacks Testnet transaction signing. Reconnect.");
  const accounts = namespace.accounts;
  if (!accounts.length || accounts.some((a) => !a.startsWith(CHAIN + ":")))
    throw Error("Switch your mobile wallet to Stellar Testnet and reconnect.");
  const address = accounts[0].slice(CHAIN.length + 1);
  if (!/^G[A-Z2-7]{55}$/.test(address))
    throw Error("Wallet returned an invalid Testnet public address.");
  return address;
}

async function closeSession(api: SignClient, topic: string) {
  if (api.session.keys.includes(topic))
    await api.disconnect({
      topic,
      reason: { code: 6000, message: "User disconnected" },
    });
}

export async function connectMobile(
  onUri: (uri: string) => void,
  signal: AbortSignal,
): Promise<ExecutionWallet> {
  const api = await getWalletConnect();
  if (signal.aborted) throw cancelled();
  const { uri, approval } = await api.connect({
    requiredNamespaces: {
      stellar: { chains: [CHAIN], methods: [SIGN_METHOD], events: [] },
    },
  });
  if (uri && !signal.aborted) onUri(uri);
  let aborted = false;
  const session = await new Promise<Session>((resolve, reject) => {
    const cleanup = () => {
      clearTimeout(timer);
      signal.removeEventListener("abort", abort);
    };
    const abort = () => {
      aborted = true;
      cleanup();
      reject(cancelled());
    };
    const timer = setTimeout(() => {
      aborted = true;
      cleanup();
      reject(Error("Pairing timed out. Start a new connection."));
    }, 180000);
    signal.addEventListener("abort", abort, { once: true });
    if (signal.aborted) abort();
    void approval().then(
      (s) => {
        cleanup();
        if (aborted) {
          void closeSession(api, s.topic).catch(() => {});
          return;
        }
        resolve(s);
      },
      (e) => {
        cleanup();
        reject(e);
      },
    );
  });
  let address: string;
  try {
    address = testnetAddress(session);
    const { StrKey } = await import("@stellar/stellar-sdk");
    if (!StrKey.isValidEd25519PublicKey(address))
      throw Error("Wallet returned an invalid Testnet public address.");
  } catch (e) {
    await closeSession(api, session.topic).catch(() => {});
    throw e;
  }
  const validate = async () => {
    const active = api.session.get(session.topic);
    if (testnetAddress(active) !== address)
      throw Error("Wallet account or session changed. Reconnect.");
  };
  return {
    kind: "mobile",
    address,
    validate,
    sign: async (xdr) => {
      await validate();
      const result = await api.request<{ signedXDR: string }>({
        topic: session.topic,
        chainId: CHAIN,
        request: { method: SIGN_METHOD, params: { xdr } },
      });
      if (typeof result?.signedXDR !== "string" || !result.signedXDR)
        throw Error("Mobile wallet did not return a signed transaction.");
      return result.signedXDR;
    },
    disconnect: () => closeSession(api, session.topic),
  };
}
