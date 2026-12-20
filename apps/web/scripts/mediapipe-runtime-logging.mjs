// Emscripten sends native stderr to console.error by default, even for INFO
// messages. Next.js development treats console.error as a runtime error.
// Change only the known successful CPU delegate initialization message.
// No global console patch, broad filtering, or suppression of other stderr.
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

// Adapt the generated loader rather than a React component: the loader binds
// console.error when the module is initialized, before the first inference.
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
