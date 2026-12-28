#!/usr/bin/env bash
#  ╔══════════════════════════════════════════════════════════════════╗
#  ║                                                                  ║
#  ║   ███╗   ███╗ █████╗ ███╗   ██╗██╗   ██╗                         ║
#  ║   ████╗ ████║██╔══██╗████╗  ██║██║   ██║                         ║
#  ║   ██╔████╔██║███████║██╔██╗ ██║██║   ██║                         ║
#  ║   ██║╚██╔╝██║██╔══██║██║╚██╗██║██║   ██║                         ║
#  ║   ██║ ╚═╝ ██║██║  ██║██║ ╚████║╚██████╔╝                         ║
#  ║   ╚═╝     ╚═╝╚═╝  ╚═╝╚═╝  ╚═══╝ ╚═════╝                          ║
#  ║                                                                  ║
#  ║                    PERSONAL PORTFOLIO                            ║
#  ║                    Designed & Developed                          ║
#  ║                                                                  ║
#  ╠══════════════════════════════════════════════════════════════════╣
#  ║                                                                  ║
#  ║  AUTHOR    : Manu Bharadwaj                                      ║
#  ║  GITHUB    : https://github.com/Manu577228                       ║
#  ║  YOUTUBE   : https://www.youtube.com/@code-with-Bharadwaj        ║
#  ║  PORTFOLIO : https://manu-bharadwaj-portfolio.vercel.app/        ║
#  ║                                                                  ║
#  ║  © 2026 Manu Bharadwaj. All rights reserved.                     ║
#  ║                                                                  ║
#  ╚══════════════════════════════════════════════════════════════════╝

set -euo pipefail
for tool in rustup cargo rustc stellar; do
  if ! command -v "$tool" >/dev/null; then
    echo "Missing $tool. See contracts/escrow/README.md for setup." >&2
    exit 1
  fi
done
rustc --version
cargo --version
stellar --version
if ! rustup target list --installed | grep -qx wasm32v1-none; then
  echo "Missing wasm32v1-none. Run: rustup target add wasm32v1-none" >&2
  exit 1
fi
echo "Stellar tooling detected. Verify CLI, SDK and Testnet protocol compatibility before deployment."
