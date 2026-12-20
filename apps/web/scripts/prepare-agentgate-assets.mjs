// Serve the pinned, installed MediaPipe WASM runtime from the app's own origin.
// Do not execute a third-party CDN script alongside wallet-connected code.
import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { adaptMediaPipeLoader } from "./mediapipe-runtime-logging.mjs";

const source = fileURLToPath(
  new URL("../node_modules/@mediapipe/tasks-vision/wasm/", import.meta.url),
);
const target = fileURLToPath(
  new URL("../public/agentgate/wasm/", import.meta.url),
);
const loaders = ["vision_wasm_internal.js", "vision_wasm_nosimd_internal.js"];
// Validate both installed variants before touching the generated public assets.
const adapted = loaders.map((name) => [
  name,
  adaptMediaPipeLoader(readFileSync(join(source, name), "utf8")),
]);
mkdirSync(target, { recursive: true });
cpSync(source, target, { recursive: true });
for (const [name, contents] of adapted) {
  writeFileSync(join(target, name), contents, "utf8");
}
