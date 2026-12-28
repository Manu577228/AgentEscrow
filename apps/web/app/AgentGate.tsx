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

import { useEffect, useRef, useState } from "react";
import type { GateSession } from "./agentgate-session";
import { connectDesktop } from "./execution-wallet";
import type { GestureAction, HandPose } from "./gesture-intent";
import SiteIcon from "./SiteIcon";
import { useGestureCamera } from "./useGestureCamera";

const poseLabels: Record<HandPose, string> = {
  none: "No hand detected",
  palm: "Open palm detected",
  thumb: "Thumbs up detected",
  pinch: "Pinch detected",
  fist: "Closed fist detected",
};
const shorten = (address: string) =>
  `${address.slice(0, 7)}…${address.slice(-6)}`;

export default function AgentGate({
  onGuest,
  onVerified,
}: {
  onGuest: () => void;
  onVerified: (session: GateSession) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const alive = useRef(true);
  const signing = useRef(false);
  const [awake, setAwake] = useState(false);
  const [cameraEnabled, setCameraEnabled] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const cameraRetry = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const [chosen, setChosen] = useState<"wallet" | "guest">("wallet");
  const [busy, setBusy] = useState(false);
  const [paused, setPaused] = useState(false);
  const [notice, setNotice] = useState("");
  const [verified, setVerified] = useState<GateSession | null>(null);
  const verifyButton = useRef<HTMLButtonElement>(null);
  const guestButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    alive.current = true;
    const d = dialog.current;
    if (d && !d.open) d.showModal();
    verifyButton.current?.focus({ preventScroll: true });
    return () => {
      alive.current = false;
      clearTimeout(cameraRetry.current);
      if (d?.open) d.close();
    };
  }, []);
  useEffect(() => {
    if (cameraEnabled && window.matchMedia("(max-width: 760px)").matches) {
      dialog.current?.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [cameraEnabled]);
  useEffect(() => {
    if (!verified) return;
    const timer = window.setTimeout(() => onVerified(verified), 1300);
    return () => window.clearTimeout(timer);
  }, [verified, onVerified]);

  async function verifyWallet() {
    if (signing.current || verified) return;
    signing.current = true;
    setBusy(true);
    stopCamera();
    setNotice("Connect your Testnet desktop wallet to verify ownership.");
    try {
      const [
        freighter,
        { makeChallenge, challengeMessage, ChallengeVerifier },
      ] = await Promise.all([
        import("@stellar/freighter-api"),
        import("./agentgate-session"),
      ]);
      const wallet = await connectDesktop(freighter);
      if (!alive.current) return;
      const verifier = new ChallengeVerifier(
        makeChallenge(wallet.address, window.location.origin),
      );
      setNotice(
        "Your wallet will ask you to sign an AgentGate message. This is not a transaction and has no fee.",
      );
      const response = await freighter.signMessage(
        challengeMessage(verifier.challenge),
        {
          networkPassphrase: "Test SDF Network ; September 2015",
          address: wallet.address,
        },
      );
      if (response.error || !response.signedMessage)
        throw Error(
          "Message signature declined or unsupported by this wallet.",
        );
      await wallet.validate();
      if (!alive.current) return;
      const session = verifier.verify(
        response.signedMessage,
        response.signerAddress,
        window.location.origin,
      );
      setVerified(session);
      setNotice("Testnet wallet ownership verified for this local session.");
    } catch (error) {
      if (alive.current)
        setNotice(
          error instanceof Error
            ? error.message
            : "Wallet verification unavailable. You can enter as a guest.",
        );
    } finally {
      signing.current = false;
      if (alive.current) setBusy(false);
    }
  }

  function wake() {
    setAwake(true);
    setNotice("");
  }
  function stopCamera() {
    clearTimeout(cameraRetry.current);
    cameraRetry.current = undefined;
    setShowPreview(false);
    setCameraEnabled(false);
    setAwake(false);
  }
  function selectOption(option: "wallet" | "guest") {
    setChosen(option);
    if (option === "wallet") verifyButton.current?.focus();
    else guestButton.current?.focus();
  }
  function onGesture(action: GestureAction) {
    if (action === "lock") {
      setAwake(false);
      stopCamera();
      setNotice("Gesture control stopped. The entry screen is reset.");
      return;
    }
    if (busy || verified) return;
    if (action === "wake") wake();
    else if (action === "next") selectOption("guest");
    else if (action === "previous") selectOption("wallet");
    else if (action === "confirm") void verifyWallet();
    else if (action === "select") {
      if (chosen === "guest") onGuest();
      else void verifyWallet();
    }
  }
  const camera = useGestureCamera({
    active: cameraEnabled && !busy && !verified,
    awake,
    motionPaused: paused,
    onAction: onGesture,
    onStop: () => {
      stopCamera();
      setNotice(
        "Camera paused while the tab was hidden. Enable it again to continue.",
      );
    },
  });
  const cameraLive = camera.phase === "ready";
  const holding =
    cameraLive &&
    !camera.needsRelease &&
    camera.pose !== "none" &&
    !(awake && camera.pose === "palm");
  const selectedLabel = chosen === "wallet" ? "Wallet" : "Guest";
  const trackingHint = camera.needsRelease
    ? `Gesture accepted · ${awake ? `${selectedLabel} selected · ` : ""}lower your hand`
    : camera.pose === "none"
      ? camera.handVisible
        ? "Hand detected · spread all fingers"
        : awake
          ? `${selectedLabel} selected · show palm to swipe or pinch`
          : "No hand detected · move into view"
      : awake && camera.pose === "palm"
        ? "Swipe left for wallet or right for guest"
        : `${poseLabels[camera.pose]} · hold ${camera.progress}%`;

  return (
    <dialog
      ref={dialog}
      className={`agent-gate ${paused ? "gate-paused" : ""}`}
      aria-labelledby="gate-title"
      onCancel={(e) => {
        e.preventDefault();
        onGuest();
      }}
    >
      <div
        className={`gate-shell ${cameraEnabled ? "gate-shell-tracking" : ""}`}
      >
        <div
          className={`gate-visual ${cameraEnabled ? "gate-visual-camera-mode" : ""}`}
        >
          <div className="gate-robot-image" aria-hidden="true" />
          <div className="gate-scan" aria-hidden="true" />
          <div className="gate-visual-header">
            <span className="gate-visual-badge">
              <i /> AgentGate
            </span>
            <button
              type="button"
              className="gate-motion"
              aria-label={
                paused ? "Resume visual animation" : "Pause visual animation"
              }
              onClick={() => setPaused((p) => !p)}
            >
              <SiteIcon name={paused ? "play" : "pause"} size={17} />
            </button>
          </div>
          <div
            className={`gate-camera ${cameraEnabled ? "gate-camera-active" : ""} ${cameraLive ? "gate-camera-live" : ""}`}
          >
            {cameraEnabled && (
              <div className="gate-camera-heading">
                <SiteIcon name="scan" size={18} />
                <span>
                  {showPreview
                    ? "Live camera + particles"
                    : "Ghost Hand · particle field"}
                </span>
                <small>ON-DEVICE</small>
              </div>
            )}
            <div
              className={`gate-camera-frame ${cameraEnabled && !showPreview ? "gate-ghost-frame" : ""}`}
              data-pose={camera.pose}
            >
              <video
                ref={camera.video}
                muted
                playsInline
                autoPlay
                aria-label="Optional local camera preview"
                aria-hidden={!cameraEnabled || !showPreview}
                className={
                  cameraEnabled && showPreview ? "" : "gate-video-private"
                }
              />
              <canvas
                ref={camera.canvas}
                aria-label="Real-time hand particle visualization"
              />
              {!cameraEnabled && (
                <span className="gate-camera-off">
                  <SiteIcon name="scan" size={33} />
                  <span>Camera off</span>
                </span>
              )}
              <div className="gate-viewfinder" aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
              </div>
              <span className="gate-preview-indicator">
                <i />
                {cameraLive
                  ? "LOCAL PARTICLE TRACKING"
                  : camera.phase === "error"
                    ? "UNAVAILABLE"
                    : cameraEnabled
                      ? "INITIALIZING"
                      : "PRIVACY MODE"}
              </span>
              {cameraLive && !camera.handVisible && (
                <div className="gate-hand-target" aria-hidden="true">
                  <span>✋</span>
                  <small>Place your hand in view</small>
                </div>
              )}
            </div>
            <div className="gate-camera-caption">
              <SiteIcon name={cameraLive ? "activity" : "lock"} size={16} />
              <span>
                {cameraLive
                  ? trackingHint
                  : cameraEnabled
                    ? camera.message || "Starting…"
                    : "Camera starts only with permission."}
              </span>
            </div>
            {holding && (
              <div className="gate-hold-meter">
                <progress
                  aria-label="Gesture hold progress"
                  value={camera.progress}
                  max={100}
                />
              </div>
            )}
            {cameraEnabled && (
              <div className="gate-ghost-controls">
                <button
                  type="button"
                  className="gate-preview-toggle"
                  disabled={!cameraLive}
                  aria-pressed={showPreview}
                  onClick={() => setShowPreview((value) => !value)}
                >
                  <SiteIcon name={showPreview ? "eye-off" : "eye"} size={16} />
                  {showPreview
                    ? "Hide live preview"
                    : "Show live preview (optional)"}
                </button>
                <small>
                  {showPreview
                    ? "Live preview may show your face or surroundings. It stays on this device."
                    : "Only particles from hand landmarks appear. Camera frames are processed locally and may contain your face."}
                </small>
              </div>
            )}
          </div>
          <div className="gate-visual-foot">
            <span>Agent interface</span>
            <span>Illustration · not biometric identity</span>
          </div>
        </div>
        <div className="gate-panel">
          <div className="gate-panel-top">
            <span className="gate-brand">
              <SiteIcon name="mark" size={26} /> AgentEscrow
            </span>
            <span className="gate-testnet">
              <i /> Testnet
            </span>
          </div>
          <button
            type="button"
            className="gate-dismiss"
            aria-label="Continue as guest and close AgentGate"
            onClick={onGuest}
          >
            <SiteIcon name="close" size={21} />
          </button>
          <div className="gate-form">
            <div
              className={`gate-status ${verified ? "gate-success" : ""}`}
              role="status"
            >
              <span />
              <span>
                {verified
                  ? "Wallet ownership verified"
                  : busy
                    ? "Awaiting wallet signature"
                    : awake
                      ? "Hand control ready"
                      : "Ready to enter"}
              </span>
            </div>
            <h2 id="gate-title">
              {verified ? (
                <>
                  Wallet <em>verified.</em>
                </>
              ) : (
                <>
                  Welcome to <em>AgentEscrow.</em>
                </>
              )}
            </h2>
            <p className="gate-lead">
              {verified
                ? `Welcome, ${shorten(verified.address)}. Enter your local Testnet workspace.`
                : "Choose wallet verification or guest access. Hand control is entirely optional."}
            </p>
            {verified ? (
              <button
                className="gate-primary"
                type="button"
                onClick={() => onVerified(verified)}
              >
                <SiteIcon name="check" size={21} /> Enter workspace{" "}
                <SiteIcon name="arrow" size={19} />
              </button>
            ) : (
              <>
                <section
                  className="gate-login-guide"
                  aria-label="How to enter with a wallet"
                >
                  <h3>
                    <SiteIcon name="wallet" size={16} /> Enter with a wallet
                  </h3>
                  <ol>
                    <li>
                      On desktop, unlock Freighter or a compatible extension and
                      select <strong>Stellar Testnet</strong>.
                    </li>
                    <li>
                      Select <strong>Verify with Testnet wallet</strong>.
                    </li>
                    <li>
                      Approve the message in your wallet. No XLM or transaction
                      fee is charged.
                    </li>
                  </ol>
                </section>
                <div className="gate-action-stack">
                  <button
                    ref={verifyButton}
                    className={`gate-primary ${awake && chosen === "wallet" ? "gate-option-selected" : ""}`}
                    type="button"
                    disabled={busy}
                    onClick={() => void verifyWallet()}
                    onFocus={() => setChosen("wallet")}
                  >
                    <SiteIcon name="wallet" size={22} />
                    {busy
                      ? "Waiting for wallet…"
                      : "Verify with Testnet wallet"}
                    <SiteIcon name="arrow" size={19} />
                  </button>
                  <button
                    ref={guestButton}
                    type="button"
                    className={`gate-secondary ${awake && chosen === "guest" ? "gate-option-selected" : ""}`}
                    onFocus={() => setChosen("guest")}
                    onClick={onGuest}
                  >
                    <SiteIcon name="right" size={20} /> Continue as guest
                    <SiteIcon name="arrow" size={19} />
                  </button>
                  <small className="gate-wallet-note">
                    Guest access needs no wallet or camera. On mobile, enter as
                    a guest, then connect your wallet in Live Execution.
                  </small>
                </div>
                {!busy && (
                  <section
                    className="gate-tutorial"
                    aria-label="Optional hands-free navigation"
                  >
                    <div className="gate-guide-heading">
                      <h3>
                        <SiteIcon name="scan" size={17} /> Ghost Hand
                      </h3>
                      <span>Optional</span>
                    </div>
                    {!awake ? (
                      <>
                        <ol className="gate-tutorial-steps">
                          <li>
                            <span aria-hidden="true">📷</span>
                            <div>
                              <strong>1. Enable hand control</strong>
                              <small>
                                Allow camera access. Only your hand particles
                                appear.
                              </small>
                            </div>
                          </li>
                          <li>
                            <span aria-hidden="true">✋</span>
                            <div>
                              <strong>2. Show an open palm</strong>
                              <small>
                                Face the camera with your entire hand visible
                                and fingers spread.
                              </small>
                            </div>
                          </li>
                          <li>
                            <span aria-hidden="true">⏳</span>
                            <div>
                              <strong>3. Hold until 100%</strong>
                              <small>
                                Keep your palm still. When accepted, lower your
                                hand briefly.
                              </small>
                            </div>
                          </li>
                        </ol>
                        {!cameraEnabled && (
                          <button
                            className="gate-secondary gate-enable-hand"
                            type="button"
                            onClick={() => {
                              setNotice("");
                              setAwake(false);
                              setShowPreview(false);
                              setCameraEnabled(true);
                            }}
                          >
                            <SiteIcon name="scan" size={19} /> Enable Ghost Hand{" "}
                            <SiteIcon name="arrow" size={17} />
                          </button>
                        )}
                        {cameraEnabled && (
                          <p className="gate-guide-state" role="status">
                            {cameraLive
                              ? trackingHint
                              : camera.phase === "error"
                                ? "Camera unavailable. Retry or use the entry buttons above."
                                : "Waiting for camera access and local hand tracking…"}
                          </p>
                        )}
                      </>
                    ) : (
                      <>
                        <p className="gate-guide-state" role="status">
                          {camera.needsRelease
                            ? "Lower your hand to release the gesture."
                            : `Selected: ${chosen === "wallet" ? "Verify with Testnet wallet" : "Continue as guest"}`}
                        </p>
                        <div className="gate-tutorial-actions">
                          <div>
                            <span aria-hidden="true">✋ ↔</span>
                            <strong>Swipe left / right</strong>
                            <small>
                              Left selects wallet. Right selects guest.
                            </small>
                          </div>
                          <div>
                            <span aria-hidden="true">🤏</span>
                            <strong>Pinch and hold</strong>
                            <small>
                              Touch thumb and index tips until 100% to select.
                            </small>
                          </div>
                          <div>
                            <span aria-hidden="true">👍</span>
                            <strong>Thumbs up</strong>
                            <small>
                              Hold to open the wallet verification prompt.
                            </small>
                          </div>
                          <div>
                            <span aria-hidden="true">✊</span>
                            <strong>Closed fist</strong>
                            <small>Hold to stop hand control.</small>
                          </div>
                        </div>
                        <p className="gate-gesture-release">
                          Lower your hand between gestures. Approve wallet
                          messages in your wallet, not with a gesture.
                        </p>
                      </>
                    )}
                    {cameraEnabled && (
                      <div className="gate-camera-controls">
                        <button
                          type="button"
                          onClick={() => {
                            stopCamera();
                            setNotice(
                              "Hand control stopped. Use the entry buttons to continue.",
                            );
                          }}
                        >
                          <SiteIcon name="close" size={15} /> Stop camera
                        </button>
                        {camera.phase === "error" && (
                          <button
                            type="button"
                            onClick={() => {
                              stopCamera();
                              cameraRetry.current = setTimeout(() => {
                                if (alive.current) setCameraEnabled(true);
                              }, 100);
                            }}
                          >
                            Retry camera
                          </button>
                        )}
                      </div>
                    )}
                  </section>
                )}
              </>
            )}
            {(notice || (cameraEnabled && camera.phase === "error")) && (
              <p className="gate-notice" role="status">
                {cameraEnabled && camera.phase === "error"
                  ? camera.message
                  : notice}
              </p>
            )}
          </div>
          <div className="gate-privacy">
            <SiteIcon name="lock" size={17} />
            <p>
              Camera footage stays on your device and is hidden by default.
              Gestures only navigate the screen. Wallet verification creates a
              local session, not a server account.
            </p>
          </div>
        </div>
      </div>
    </dialog>
  );
}
