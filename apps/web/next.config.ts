import type { NextConfig } from "next";

const apiBaseUrl = (
  process.env.API_BASE_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const nextConfig: NextConfig = {
  agentRules: false,
  experimental: { agentUpgrade: false },
  async rewrites() {
    return [
      { source: "/api/health", destination: `${apiBaseUrl}/health` },
      {
        source: "/api/stellar/escrows",
        destination: `${apiBaseUrl}/stellar/escrows`,
      },
      {
        source: "/api/stellar/escrows/observe",
        destination: `${apiBaseUrl}/stellar/escrows/observe`,
      },
      {
        source: "/api/stellar/contract",
        destination: `${apiBaseUrl}/stellar/contract`,
      },
    ];
  },
};

export default nextConfig;
