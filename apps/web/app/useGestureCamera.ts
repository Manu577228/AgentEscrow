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

"use client";

import type { GestureRecognizer } from "@mediapipe/tasks-vision";
import { useEffect, useRef, useState } from "react";
import {
  classifyHand,
  type GestureAction,
  GestureIntent,
  type HandPose,
} from "./gesture-intent";

import { HandParticleField, paintHandParticles } from "./hand-particles";

const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task";
const MODEL_SHA256 =
  "97952348cf6a6a4915c2ea1496b4b37ebabc50cbbf80571435643c455f2b0482";
export function useGestureCamera({
  active,
  awake,
  motionPaused,
  onAction,
  onStop,
}: {
  active: boolean;
  awake: boolean;
  motionPaused: boolean;
  onAction: (action: GestureAction) => void;
  onStop: () => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const callback = useRef(onAction);
  const stopCallback = useRef(onStop);
  const awakeRef = useRef(awake);
  const motionPausedRef = useRef(motionPaused);
  const [phase, setPhase] = useState<"off" | "loading" | "ready" | "error">(
    "off",
  );
  const [pose, setPose] = useState<HandPose>("none");
  const [handVisible, setHandVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const [needsRelease, setNeedsRelease] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    callback.current = onAction;
    stopCallback.current = onStop;
    awakeRef.current = awake;
    motionPausedRef.current = motionPaused;
  }, [onAction, onStop, awake, motionPaused]);

  useEffect(() => {
    if (!active) {
      setPhase("off");
      setPose("none");
      setHandVisible(false);
      setProgress(0);
      setNeedsRelease(false);
      return;
    }
    let disposed = false;
    let stream: MediaStream | undefined;
    let recognizer: GestureRecognizer | undefined;
    let frame = 0;
    const abort = new AbortController();
    const intent = new GestureIntent();
    const particles = new HandParticleField();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lastPaint = 0;
    let lastAnimate = true;
    let last = 0;
    let lastVideoTime = -1;
    let lastPose: HandPose = "none";
    let lastHandVisible = false;
    let lastProgress = 0;
    let lastNeedsRelease = false;
    let loadTimeout: ReturnType<typeof setTimeout> | undefined;
    function release() {
      if (disposed) return;
      disposed = true;
      abort.abort();
      clearTimeout(loadTimeout);
      cancelAnimationFrame(frame);
      particles.clear();
      stream?.getTracks().forEach((track) => {
        track.stop();
      });
      recognizer?.close();
      if (video.current) video.current.srcObject = null;
      const context = canvas.current?.getContext("2d");
      if (context)
        context.clearRect(0, 0, context.canvas.width, context.canvas.height);
    }
    function paint(time: number, animate: boolean) {
      const c = canvas.current;
      const v = video.current;
      if (!c || !v?.videoWidth || !v.videoHeight) return;
      const width = Math.min(960, Math.round(v.videoWidth * 1.5));
      const height = Math.round((width * v.videoHeight) / v.videoWidth);
      if (c.width !== width) c.width = width;
      if (c.height !== height) c.height = height;
      const ctx = c.getContext("2d");
      if (!ctx) return;
      particles.step(time, animate);
      paintHandParticles(ctx, particles, animate);
      lastPaint = time;
    }
    function tick(time: number) {
      if (disposed) return;
      const v = video.current;
      try {
        let updated = false;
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
          const landmarksDetected =
            r.landmarks.length === 1 && r.landmarks[0].length === 21;
          let sample = landmarksDetected
            ? classifyHand(
                r.landmarks[0],
                r.gestures[0]?.[0]?.categoryName ?? "None",
                r.gestures[0]?.[0]?.score ?? 0,
              )
            : classifyHand(undefined, "None", 0);
          const detected = particles.setHand(
            landmarksDetected ? r.landmarks[0] : undefined,
            sample.pose,
          );
          if (!detected) sample = classifyHand(undefined, "None", 0);
          updated = true;
          if (detected !== lastHandVisible) {
            lastHandVisible = detected;
            setHandVisible(detected);
          }
          if (sample.pose !== lastPose) {
            lastPose = sample.pose;
            setPose(sample.pose);
          }
          const action = intent.update(sample, time, awakeRef.current);
          if (intent.needsRelease !== lastNeedsRelease) {
            lastNeedsRelease = intent.needsRelease;
            setNeedsRelease(lastNeedsRelease);
          }
          const percent = Math.floor(intent.progress / 10) * 10;
          if (percent !== lastProgress) {
            lastProgress = percent;
            setProgress(percent);
          }
          if (action) callback.current(action);
        }
        if (!updated && last > 0 && time - last > 1200 && lastHandVisible) {
          particles.clear();
          intent.reset();
          lastHandVisible = false;
          lastPose = "none";
          lastProgress = 0;
          lastNeedsRelease = false;
          setHandVisible(false);
          setPose("none");
          setProgress(0);
          setNeedsRelease(false);
          updated = true;
        }
        const animate = !motionPausedRef.current && !reducedMotion.matches;
        if (
          !disposed &&
          (updated ||
            animate !== lastAnimate ||
            (animate && particles.active && time - lastPaint >= 32))
        ) {
          paint(time, animate);
        }
        lastAnimate = animate;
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
      setHandVisible(false);
      setProgress(0);
      setNeedsRelease(false);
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
        loadTimeout = setTimeout(() => {
          if (disposed) return;
          release();
          setPhase("error");
          setMessage(
            "Camera or gesture model took too long to start. Retry or use buttons.",
          );
        }, 45000);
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
          numHands: 1,
          minHandDetectionConfidence: 0.5,
          minHandPresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });
        if (disposed) {
          instance.close();
          return;
        }
        recognizer = instance;
        clearTimeout(loadTimeout);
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
  return {
    video,
    canvas,
    phase,
    pose,
    handVisible,
    progress,
    needsRelease,
    message,
  };
}
