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

const STDERR_BINDING = "var err=console.error.bind(console);";

export function createMediaPipeStderr(consoleLike) {
  const error = consoleLike.error.bind(consoleLike);
  const info = consoleLike.info.bind(consoleLike);
  return (...args) => {
    if (
      args.length === 1 &&
      typeof args[0] === "string" &&
      args[0].trim() === "INFO: Created TensorFlow Lite XNNPACK delegate for CPU."
    ) {
      info(...args);
    } else {
      error(...args);
    }
  };
}

export function adaptMediaPipeLoader(source) {
  if (source.split(STDERR_BINDING).length !== 2) {
    throw new Error(
      "MediaPipe WASM loader has changed; review the exact stderr binding before updating the pinned runtime.",
    );
  }
  return source.replace(
    STDERR_BINDING,
    `var err=(${createMediaPipeStderr.toString()})(console);`,
  );
}
