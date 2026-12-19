import "./proof-studio.css";
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AgentEscrow",
  description: "The trust layer for the autonomous agent economy.",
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
