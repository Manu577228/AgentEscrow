"use client";

import { useEffect, useRef, useState } from "react";
import type { GateSession } from "./agentgate-session";
import { connectDesktop } from "./execution-wallet";
import type { GestureAction, HandPose } from "./gesture-intent";
import SiteIcon from "./SiteIcon";
import { useGestureCamera } from "./useGestureCamera";

const poseLabels: Record<HandPose, string> = {
  none: "Show one hand",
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
    return () => {
      alive.current = false;
      if (d?.open) d.close();
    };
  }, []);
  useEffect(() => {
    if (!verified) return;
    const timer = window.setTimeout(() => onVerified(verified), 1300);
    return () => window.clearTimeout(timer);
  }, [verified, onVerified]);

  async function verifyWallet() {
    if (signing.current || verified) return;
    signing.current = true;
    setBusy(true);
    setAwake(true);
    setCameraEnabled(false);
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
    setNotice(
      "Choose wallet verification or guest access. No transaction will be signed.",
    );
  }
  function selectOption(option: "wallet" | "guest") {
    setChosen(option);
    if (option === "wallet") verifyButton.current?.focus();
    else guestButton.current?.focus();
  }
  function onGesture(action: GestureAction) {
    if (action === "lock") {
      setAwake(false);
      setCameraEnabled(false);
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
    onAction: onGesture,
    onStop: () => {
      setCameraEnabled(false);
      setNotice(
        "Camera paused while the tab was hidden. Enable it again to continue.",
      );
    },
  });
  const cameraLive = camera.phase === "ready";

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
      <div className="gate-shell">
        <div className="gate-visual">
          <div className="gate-robot-image" aria-hidden="true" />
          <div className="gate-rings" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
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
            className={`gate-camera ${cameraLive ? "gate-camera-live" : ""}`}
          >
            <div className="gate-camera-frame">
              {/* A silent, local preview; no recording or transmission. */}
              <video
                ref={camera.video}
                muted
                playsInline
                autoPlay
                aria-label="Local camera preview"
                className={cameraEnabled ? "" : "gate-video-hidden"}
              />
              <canvas
                ref={camera.canvas}
                aria-label="Hand landmark visualization"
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
                  ? "LOCAL TRACKING"
                  : camera.phase === "error"
                    ? "UNAVAILABLE"
                    : cameraEnabled
                      ? "INITIALIZING"
                      : "PRIVACY MODE"}
              </span>
            </div>
            <div className="gate-camera-caption">
              <SiteIcon name={cameraLive ? "activity" : "lock"} size={16} />
              <span>
                {cameraLive
                  ? poseLabels[camera.pose]
                  : cameraEnabled
                    ? camera.message || "Starting…"
                    : "Camera starts only with permission."}
              </span>
            </div>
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
                      ? "Input ready"
                      : "Session standby"}
              </span>
            </div>
            <h2 id="gate-title">
              {verified ? (
                <>
                  Identity <em>verified.</em>
                </>
              ) : (
                <>
                  Your secure <em>session.</em>
                </>
              )}
            </h2>
            <p className="gate-lead">
              {verified
                ? `Welcome, ${shorten(verified.address)}. Enter your local Testnet workspace.`
                : awake
                  ? "Select how to enter. Your wallet, never a gesture, establishes your identity."
                  : "Raise an open palm to awaken your agent, or continue using the controls."}
            </p>
            <fieldset className="gate-steps" aria-label="Session entry steps">
              <span className={!awake ? "gate-step-active" : "gate-step-done"}>
                <SiteIcon name={awake ? "check" : "scan"} size={15} /> Activate
              </span>
              <SiteIcon name="right" size={13} />
              <span
                className={
                  verified ? "gate-step-done" : awake ? "gate-step-active" : ""
                }
              >
                <SiteIcon name={verified ? "check" : "proof"} size={15} />{" "}
                Verify
              </span>
              <SiteIcon name="right" size={13} />
              <span className={verified ? "gate-step-active" : ""}>
                <SiteIcon name="arrow" size={15} /> Enter
              </span>
            </fieldset>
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
                {!awake && (
                  <div className="gate-action-stack">
                    <button
                      className="gate-primary"
                      type="button"
                      onClick={() => {
                        setNotice("");
                        setCameraEnabled(true);
                      }}
                      disabled={cameraEnabled || busy}
                    >
                      <SiteIcon name="scan" size={22} />
                      {cameraEnabled
                        ? cameraLive
                          ? "Show your open palm"
                          : "Starting camera…"
                        : "Enable gesture control"}
                      <SiteIcon name="arrow" size={19} />
                    </button>
                    <button
                      className="gate-secondary"
                      type="button"
                      onClick={wake}
                    >
                      <SiteIcon name="terminal" size={19} /> Use buttons or
                      keyboard <SiteIcon name="right" size={17} />
                    </button>
                  </div>
                )}
                {awake && (
                  <div className="gate-action-stack">
                    <button
                      ref={verifyButton}
                      className={`gate-primary ${chosen === "wallet" ? "gate-option-selected" : ""}`}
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
                      className={`gate-secondary ${chosen === "guest" ? "gate-option-selected" : ""}`}
                      onFocus={() => setChosen("guest")}
                      onClick={onGuest}
                    >
                      <SiteIcon name="right" size={20} /> Continue as guest
                    </button>
                    <small className="gate-wallet-note">
                      Desktop message-signing wallet required for session
                      verification. On mobile, enter as a guest and connect your
                      wallet in Live Execution.
                    </small>
                  </div>
                )}
                {!awake && (
                  <button
                    type="button"
                    className="gate-guest"
                    onClick={onGuest}
                  >
                    Skip and explore as guest{" "}
                    <SiteIcon name="arrow" size={15} />
                  </button>
                )}
                {cameraEnabled && (
                  <div className="gate-camera-controls">
                    <button
                      type="button"
                      onClick={() => setCameraEnabled(false)}
                    >
                      <SiteIcon name="close" size={15} /> Stop camera
                    </button>
                    {camera.phase === "error" && (
                      <button
                        type="button"
                        onClick={() => {
                          setCameraEnabled(false);
                          setTimeout(() => {
                            if (alive.current) setCameraEnabled(true);
                          }, 100);
                        }}
                      >
                        Retry camera
                      </button>
                    )}
                  </div>
                )}
                {awake && !cameraEnabled && !busy && (
                  <button
                    type="button"
                    className="gate-gesture-link"
                    onClick={() => setCameraEnabled(true)}
                  >
                    Activate gesture controls <SiteIcon name="scan" size={15} />
                  </button>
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
              Camera frames stay on-device. Gesture recognition is optional and
              does not authenticate or authorize transactions. Wallet
              verification is local to this tab, not a server account login.
            </p>
          </div>
          <details className="gate-gesture-help">
            <summary>
              Gesture guide <SiteIcon name="right" size={15} />
            </summary>
            <div>
              <span>✋ Hold palm · wake</span>
              <span>↔ Swipe palm · choose</span>
              <span>🤏 Pinch · select</span>
              <span>👍 Thumbs up · request wallet check</span>
              <span>✊ Fist · stop & reset</span>
            </div>
          </details>
        </div>
      </div>
    </dialog>
  );
}
