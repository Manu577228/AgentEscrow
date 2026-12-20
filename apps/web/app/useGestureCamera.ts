"use client";

import type {
  GestureRecognizer,
  NormalizedLandmark,
} from "@mediapipe/tasks-vision";
import { useEffect, useRef, useState } from "react";
import {
  classifyHand,
  type GestureAction,
  GestureIntent,
  type HandPose,
} from "./gesture-intent";

const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task";
const MODEL_SHA256 =
  "97952348cf6a6a4915c2ea1496b4b37ebabc50cbbf80571435643c455f2b0482";
const CONNECTIONS = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [0, 5],
  [5, 6],
  [6, 7],
  [7, 8],
  [5, 9],
  [9, 10],
  [10, 11],
  [11, 12],
  [9, 13],
  [13, 14],
  [14, 15],
  [15, 16],
  [13, 17],
  [17, 18],
  [18, 19],
  [19, 20],
  [0, 17],
];

export function useGestureCamera({
  active,
  awake,
  onAction,
  onStop,
}: {
  active: boolean;
  awake: boolean;
  onAction: (action: GestureAction) => void;
  onStop: () => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const callback = useRef(onAction);
  const stopCallback = useRef(onStop);
  const awakeRef = useRef(awake);
  const [phase, setPhase] = useState<"off" | "loading" | "ready" | "error">(
    "off",
  );
  const [pose, setPose] = useState<HandPose>("none");
  const [message, setMessage] = useState("");
  useEffect(() => {
    callback.current = onAction;
    stopCallback.current = onStop;
    awakeRef.current = awake;
  }, [onAction, onStop, awake]);

  useEffect(() => {
    if (!active) {
      setPhase("off");
      setPose("none");
      return;
    }
    let disposed = false;
    let stream: MediaStream | undefined;
    let recognizer: GestureRecognizer | undefined;
    let frame = 0;
    const abort = new AbortController();
    const intent = new GestureIntent();
    let last = 0;
    let lastVideoTime = -1;
    let lastPose: HandPose = "none";
    function release() {
      if (disposed) return;
      disposed = true;
      abort.abort();
      cancelAnimationFrame(frame);
      stream?.getTracks().forEach((track) => {
        track.stop();
      });
      recognizer?.close();
      if (video.current) video.current.srcObject = null;
      const context = canvas.current?.getContext("2d");
      if (context)
        context.clearRect(0, 0, context.canvas.width, context.canvas.height);
    }
    function draw(points: NormalizedLandmark[] | undefined) {
      const c = canvas.current;
      const v = video.current;
      if (!c || !v?.videoWidth) return;
      c.width = v.videoWidth;
      c.height = v.videoHeight;
      const ctx = c.getContext("2d");
      if (!ctx || !points?.length) return;
      ctx.strokeStyle = "#6af3d4";
      ctx.fillStyle = "#d3fff1";
      ctx.lineWidth = 2;
      for (const [a, b] of CONNECTIONS) {
        const pa = points[a],
          pb = points[b];
        if (!pa || !pb) continue;
        ctx.beginPath();
        ctx.moveTo(pa.x * c.width, pa.y * c.height);
        ctx.lineTo(pb.x * c.width, pb.y * c.height);
        ctx.stroke();
      }
      for (const p of points) {
        ctx.beginPath();
        ctx.arc(p.x * c.width, p.y * c.height, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    function tick(time: number) {
      if (disposed) return;
      const v = video.current;
      try {
        if (
          v &&
          recognizer &&
          v.readyState >= 2 &&
          time - last >= 115 &&
          v.currentTime !== lastVideoTime
        ) {
          last = time;
          lastVideoTime = v.currentTime;
          const r = recognizer.recognizeForVideo(v, time);
          const sample =
            r.landmarks.length === 1
              ? classifyHand(
                  r.landmarks[0],
                  r.gestures[0]?.[0]?.categoryName ?? "None",
                  r.gestures[0]?.[0]?.score ?? 0,
                )
              : classifyHand(undefined, "None", 0);
          draw(r.landmarks.length === 1 ? r.landmarks[0] : undefined);
          if (sample.pose !== lastPose) {
            lastPose = sample.pose;
            setPose(sample.pose);
          }
          const action = intent.update(sample, time, awakeRef.current);
          if (action) callback.current(action);
        }
        if (!disposed) frame = requestAnimationFrame(tick);
      } catch {
        release();
        setPhase("error");
        setMessage(
          "Gesture tracking stopped. Use the buttons or restart the camera.",
        );
      }
    }
    async function start() {
      setPhase("loading");
      setMessage("Requesting camera access…");
      setPose("none");
      try {
        if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia)
          throw Error(
            "Camera access requires HTTPS or localhost. Use the keyboard instead.",
          );
        const acquired = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode: "user",
            width: { ideal: 480 },
            height: { ideal: 360 },
          },
        });
        if (disposed) {
          acquired.getTracks().forEach((t) => {
            t.stop();
          });
          return;
        }
        stream = acquired;
        if (!video.current) throw Error("Camera preview unavailable.");
        video.current.srcObject = stream;
        await video.current.play();
        if (disposed) return;
        setMessage("Loading the local gesture model…");
        const [{ FilesetResolver, GestureRecognizer }, response] =
          await Promise.all([
            import("@mediapipe/tasks-vision"),
            fetch(MODEL_URL, {
              credentials: "omit",
              referrerPolicy: "no-referrer",
              signal: abort.signal,
            }),
          ]);
        if (!response.ok)
          throw Error(
            "Gesture model unavailable. Try later or use the controls.",
          );
        const model = new Uint8Array(await response.arrayBuffer());
        const hash = Array.from(
          new Uint8Array(await crypto.subtle.digest("SHA-256", model)),
          (b) => b.toString(16).padStart(2, "0"),
        ).join("");
        if (hash !== MODEL_SHA256)
          throw Error("Gesture model integrity check failed.");
        if (disposed) return;
        const files = await FilesetResolver.forVisionTasks("/agentgate/wasm");
        const instance = await GestureRecognizer.createFromOptions(files, {
          baseOptions: { modelAssetBuffer: model, delegate: "CPU" },
          runningMode: "VIDEO",
          numHands: 2,
          minHandDetectionConfidence: 0.6,
          minHandPresenceConfidence: 0.6,
          minTrackingConfidence: 0.6,
        });
        if (disposed) {
          instance.close();
          return;
        }
        recognizer = instance;
        setPhase("ready");
        setMessage("Position one hand in the camera frame.");
        frame = requestAnimationFrame(tick);
      } catch (error) {
        if (disposed) return;
        release();
        setPhase("error");
        setMessage(
          error instanceof DOMException && error.name === "NotAllowedError"
            ? "Camera permission declined. You can still use the buttons."
            : error instanceof Error
              ? error.message
              : "Camera or gesture model unavailable.",
        );
      }
    }
    const hide = () => {
      if (document.hidden) {
        release();
        stopCallback.current();
      }
    };
    document.addEventListener("visibilitychange", hide);
    void start();
    return () => {
      document.removeEventListener("visibilitychange", hide);
      release();
    };
  }, [active]);
  return { video, canvas, phase, pose, message };
}
