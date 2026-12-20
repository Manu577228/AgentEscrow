import type { Metadata } from "next";
import "./globals.css";
import "./proof-studio.css";
import "./agent-motion.css";
export const metadata: Metadata = {
  title: "AgentEscrow · Proof-to-Pay on Stellar",
  description:
    "Cryptographic commitments, verifiable work and Soroban escrow settlement on Stellar Testnet.",
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
