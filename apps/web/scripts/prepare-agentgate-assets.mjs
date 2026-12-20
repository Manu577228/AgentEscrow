// Serve the pinned, installed MediaPipe WASM runtime from the app's own origin.
// Do not execute a third-party CDN script alongside wallet-connected code.
import { cpSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const source = fileURLToPath(new URL("../node_modules/@mediapipe/tasks-vision/wasm/", import.meta.url));
const target = fileURLToPath(new URL("../public/agentgate/wasm/", import.meta.url));
mkdirSync(target, { recursive: true });
cpSync(source, target, { recursive: true });
