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

export default function DigestMatrix({ digest }: { digest: string }) {
  const bits = Array.from({ length: 256 }, (_, bit) => {
    const nibble = digest
      ? Number.parseInt(digest[Math.floor(bit / 4)], 16)
      : 0;
    return {
      x: bit % 16,
      y: Math.floor(bit / 16),
      value: (nibble >> (3 - (bit % 4))) & 1,
    };
  });
  return (
    <div className={`digest-matrix ${digest ? "digest-ready" : ""}`}>
      <div className="matrix-topline">
        <span>SHA-256 bit map</span>
        <span>{digest ? "256 bits" : "Awaiting digest"}</span>
      </div>
      <div className="matrix-content">
        <svg viewBox="0 0 192 192" aria-hidden="true" className="matrix-grid">
          {bits.map(({ x, y, value }) => (
            <rect
              key={`${x}:${y}`}
              x={x * 12 + 1}
              y={y * 12 + 1}
              width="10"
              height="10"
              rx="1.5"
              className={value ? "matrix-one" : "matrix-zero"}
            />
          ))}
        </svg>
        <div className="matrix-info">
          <span className="matrix-tag">
            <i /> 1 bit
          </span>
          <span className="matrix-tag">
            <i /> 0 bit
          </span>
          <code>{digest ? digest.slice(0, 8) : "--------"}</code>
          <small>
            {digest ? "Actual digest bits" : "Generate a commitment"}
          </small>
        </div>
      </div>
    </div>
  );
}
