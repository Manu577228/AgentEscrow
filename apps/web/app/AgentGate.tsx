"use client";

import { useEffect, useRef, useState } from "react";
import type { GateSession } from "./agentgate-session";
import { connectDesktop } from "./execution-wallet";
import type { GestureAction, HandPose } from "./gesture-intent";
import SiteIcon from "./SiteIcon";
import { useGateVoice } from "./useGateVoice";
import { useGestureCamera } from "./useGestureCamera";
import { VOICE_PHRASES, type VoiceCommand } from "./voice-input";

const poseLabels: Record<HandPose, string> = {
  none: "No hand detected",
  palm: "Open palm detected",
  thumb: "Thumbs up detected",
  pinch: "Pinch detected",
  fist: "Closed fist detected",
};
const shorten = (address: string) =>
  `${address.slice(0, 7)}…${address.slice(-6)}`;
const voiceBars = Array.from({ length: 23 }, (_, index) => `wave-${index}`);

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
  const [inputMode, setInputMode] = useState<"ghost" | "voice" | "manual">(
    "ghost",
  );
  const [cameraEnabled, setCameraEnabled] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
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
    setShowPreview(false);
    voice.stop();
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
  function leaveAsGuest() {
    voice.stop();
    setCameraEnabled(false);
    setShowPreview(false);
    onGuest();
  }
  function chooseInput(mode: "ghost" | "voice" | "manual") {
    if (mode === inputMode) return;
    voice.stop();
    setCameraEnabled(false);
    setShowPreview(false);
    setInputMode(mode);
    setNotice("");
    if (mode === "manual") wake();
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
      setShowPreview(false);
      setNotice("Gesture control stopped. The entry screen is reset.");
      return;
    }
    if (busy || verified) return;
    if (action === "wake") wake();
    else if (action === "next") selectOption("guest");
    else if (action === "previous") selectOption("wallet");
    else if (action === "confirm") void verifyWallet();
    else if (action === "select") {
      if (chosen === "guest") leaveAsGuest();
      else void verifyWallet();
    }
  }
  function onVoice(command: VoiceCommand) {
    if (!alive.current || inputMode !== "voice" || busy || verified) return;
    if (command === "wake") {
      wake();
      return;
    }
    if (!awake) {
      setNotice('Say "Agent wake" first.');
      return;
    }
    if (command === "wallet") selectOption("wallet");
    else if (command === "guest") selectOption("guest");
    else if (command === "enter-guest") leaveAsGuest();
    else if (command === "verify") void verifyWallet();
  }
  const voice = useGateVoice(onVoice);
  const voiceActive =
    voice.state.phase === "listening" || voice.state.phase === "starting";
  const voicePreparing = voice.state.phase === "preparing";
  const camera = useGestureCamera({
    active: inputMode === "ghost" && cameraEnabled && !busy && !verified,
    awake,
    onAction: onGesture,
    onStop: () => {
      setCameraEnabled(false);
      setShowPreview(false);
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
  const trackingHint = camera.needsRelease
    ? "Gesture accepted · lower your hand to reset"
    : camera.pose === "none"
      ? camera.handVisible
        ? "Hand detected · spread all fingers"
        : "No hand detected · move into view"
      : awake && camera.pose === "palm"
        ? "Palm ready · move left or right"
        : `${poseLabels[camera.pose]} · hold ${camera.progress}%`;

  return (
    <dialog
      ref={dialog}
      className={`agent-gate ${paused ? "gate-paused" : ""}`}
      aria-labelledby="gate-title"
      onCancel={(e) => {
        e.preventDefault();
        leaveAsGuest();
      }}
    >
      <div className="gate-shell">
        <div
          className={`gate-visual ${cameraEnabled || inputMode === "voice" ? "gate-visual-camera-mode" : ""}`}
        >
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
          {inputMode === "voice" ? (
            <div
              className={`gate-voice-visual ${voiceActive ? "is-listening" : ""} ${voice.state.speaking ? "is-speaking" : ""}`}
            >
              <div className="gate-camera-heading">
                <SiteIcon name="mic" size={18} />
                <span>Voice interface</span>
                <small>CAMERA OFF</small>
              </div>
              <div className="gate-voice-stage">
                <div className="gate-voice-orb" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                  <SiteIcon name="mic" size={44} />
                </div>
                <div className="gate-voice-bars" aria-hidden="true">
                  {voiceBars.map((bar) => (
                    <i key={bar} />
                  ))}
                </div>
                <strong>
                  {voice.state.speaking
                    ? "Speech detected"
                    : voice.state.phase === "listening"
                      ? "Listening for your command"
                      : voice.state.phase === "starting"
                        ? "Requesting microphone"
                        : "Microphone off"}
                </strong>
                <small>
                  {voiceActive
                    ? voice.state.mode === "local"
                      ? "On-device speech recognition"
                      : "Browser speech service"
                    : "No camera or microphone until you enable voice"}
                </small>
              </div>
              <div className="gate-camera-caption">
                <SiteIcon name="activity" size={16} />
                <span>{voice.state.message}</span>
              </div>
              {voice.state.lastCommand && (
                <div className="gate-voice-command">
                  <span>Last recognized command</span>
                  <strong>{VOICE_PHRASES[voice.state.lastCommand]}</strong>
                </div>
              )}
            </div>
          ) : (
            <div
              className={`gate-camera ${cameraEnabled ? "gate-camera-active" : ""} ${cameraLive ? "gate-camera-live" : ""}`}
            >
              {cameraEnabled && (
                <div className="gate-camera-heading">
                  <SiteIcon name="scan" size={18} />
                  <span>
                    {showPreview
                      ? "Live camera preview"
                      : "Ghost Hand · landmark view"}
                  </span>
                  <small>ON-DEVICE</small>
                </div>
              )}
              <div
                className={`gate-camera-frame ${cameraEnabled && !showPreview ? "gate-ghost-frame" : ""}`}
              >
                {/* Default: no camera pixels are visible, only detected landmarks. */}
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
                {cameraLive && !camera.handVisible && (
                  <div className="gate-hand-target" aria-hidden="true">
                    <span>✋</span>
                    <small>Raise your hand in the camera's view</small>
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
                    <SiteIcon
                      name={showPreview ? "eye-off" : "eye"}
                      size={16}
                    />
                    {showPreview
                      ? "Hide live preview"
                      : "Show live preview (optional)"}
                  </button>
                  <small>
                    {showPreview
                      ? "Live preview can show your face and surroundings. It stays on this device."
                      : "Only hand landmarks are displayed. Camera frames are processed locally and may contain your face."}
                  </small>
                </div>
              )}
            </div>
          )}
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
            onClick={leaveAsGuest}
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
                  ? "Choose how to enter. Your wallet, never a gesture or voice, establishes ownership."
                  : "Use your hand, voice, or keyboard. No camera footage appears by default."}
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
            {!verified && !busy && (
              <fieldset
                className="gate-input-modes"
                aria-label="Choose interaction method"
              >
                <button
                  type="button"
                  aria-pressed={inputMode === "ghost"}
                  onClick={() => chooseInput("ghost")}
                >
                  <SiteIcon name="scan" size={21} />
                  <strong>Ghost Hand</strong>
                  <small>Landmarks only</small>
                </button>
                <button
                  type="button"
                  aria-pressed={inputMode === "voice"}
                  onClick={() => chooseInput("voice")}
                >
                  <SiteIcon name="mic" size={21} />
                  <strong>Voice</strong>
                  <small>Camera-free</small>
                </button>
                <button
                  type="button"
                  aria-pressed={inputMode === "manual"}
                  onClick={() => chooseInput("manual")}
                >
                  <SiteIcon name="terminal" size={21} />
                  <strong>Manual</strong>
                  <small>No sensors</small>
                </button>
              </fieldset>
            )}
            {!verified && !busy && inputMode === "voice" && (
              <section
                className="gate-tutorial gate-voice-tutorial"
                aria-label="Voice commands"
              >
                <h3>
                  {voiceActive
                    ? "Say one of these commands"
                    : "Hands-free voice control"}
                </h3>
                <p>
                  Say the full English phrase. Your microphone is used only
                  after you choose a listening mode.
                </p>
                <p className="gate-voice-status" role="status">
                  {voice.state.message}
                </p>
                <div className="gate-voice-phrases">
                  {(awake
                    ? ([
                        "wallet",
                        "guest",
                        "verify",
                        "enter-guest",
                        "stop",
                      ] as const)
                    : (["wake", "stop"] as const)
                  ).map((command) => (
                    <div key={command}>
                      <SiteIcon name="mic" size={13} />
                      <strong>“{VOICE_PHRASES[command]}”</strong>
                    </div>
                  ))}
                </div>
                {voiceActive ? (
                  <button
                    className="gate-secondary"
                    type="button"
                    onClick={() => voice.stop()}
                  >
                    <SiteIcon name="close" size={18} /> Stop listening
                  </button>
                ) : (
                  <div className="gate-voice-options">
                    <button
                      className="gate-primary"
                      type="button"
                      disabled={!voice.support.local || voicePreparing}
                      onClick={() => voice.start("local")}
                    >
                      <SiteIcon name="lock" size={18} /> Start private voice
                    </button>
                    {!voice.support.local && (
                      <small>
                        On-device speech recognition is not supported by this
                        browser.
                      </small>
                    )}
                    {voice.support.local && voice.support.pack && (
                      <button
                        className="gate-gesture-link"
                        type="button"
                        disabled={voicePreparing}
                        onClick={() => void voice.prepareLocal()}
                      >
                        {voicePreparing
                          ? "Preparing English pack…"
                          : "Prepare on-device English pack"}
                      </button>
                    )}
                    <small>
                      The browser speech service may process audio remotely. Use
                      private voice to require on-device recognition.
                    </small>
                    <button
                      className="gate-secondary"
                      type="button"
                      disabled={!voice.support.recognition || voicePreparing}
                      onClick={() => voice.start("browser")}
                    >
                      <SiteIcon name="mic" size={18} /> Allow browser-service
                      voice
                    </button>
                    <small>
                      AgentEscrow does not save audio or transcripts. No
                      automatic fallback.
                    </small>
                    {!voice.support.recognition && (
                      <small>
                        Voice recognition is unavailable. Choose Ghost Hand or
                        Manual.
                      </small>
                    )}
                  </div>
                )}
              </section>
            )}
            {!verified && !busy && inputMode === "ghost" && (
              <section
                className="gate-tutorial"
                aria-label="How to use hand gestures"
              >
                <h3>{awake ? "Touch-free controls" : "How to use gestures"}</h3>
                {!awake ? (
                  <ol className="gate-tutorial-steps">
                    <li>
                      <span aria-hidden="true">📷</span>
                      <div>
                        <strong>1. Enable camera</strong>
                        <small>
                          Allow camera access. Only a hand skeleton will be
                          displayed.
                        </small>
                      </div>
                    </li>
                    <li>
                      <span aria-hidden="true">✋</span>
                      <div>
                        <strong>2. Raise an open palm</strong>
                        <small>
                          Face your palm toward the camera. Keep all fingers in
                          view, about an arm’s length away.
                        </small>
                      </div>
                    </li>
                    <li>
                      <span aria-hidden="true">⏳</span>
                      <div>
                        <strong>3. Hold steady</strong>
                        <small>
                          Wait for the hold meter to reach 100%. The entry
                          choices appear.
                        </small>
                      </div>
                    </li>
                  </ol>
                ) : (
                  <>
                    <p>
                      Lower your hand briefly between gestures. The highlighted
                      option is your selection.
                    </p>
                    <div className="gate-tutorial-actions">
                      <div>
                        <span aria-hidden="true">✋ ↔</span>
                        <strong>Swipe palm</strong>
                        <small>Move left or right to choose.</small>
                      </div>
                      <div>
                        <span aria-hidden="true">🤏</span>
                        <strong>Pinch</strong>
                        <small>
                          Touch thumb and index tips, then hold to select.
                        </small>
                      </div>
                      <div>
                        <span aria-hidden="true">👍</span>
                        <strong>Thumbs up</strong>
                        <small>Hold to request a wallet check.</small>
                      </div>
                      <div>
                        <span aria-hidden="true">✊</span>
                        <strong>Closed fist</strong>
                        <small>Hold to stop the camera.</small>
                      </div>
                    </div>
                  </>
                )}
              </section>
            )}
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
                {!awake && inputMode === "ghost" && (
                  <div className="gate-action-stack">
                    <button
                      className="gate-primary"
                      type="button"
                      onClick={() => {
                        setNotice("");
                        setShowPreview(false);
                        setCameraEnabled(true);
                      }}
                      disabled={cameraEnabled || busy}
                    >
                      <SiteIcon name="scan" size={22} />
                      {cameraEnabled
                        ? cameraLive
                          ? camera.pose === "palm"
                            ? `Hold palm · ${camera.progress}%`
                            : "Show your open palm"
                          : "Starting camera…"
                        : "Enable Ghost Hand"}
                      <SiteIcon name="arrow" size={19} />
                    </button>
                    <button
                      className="gate-secondary"
                      type="button"
                      onClick={() => chooseInput("manual")}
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
                      onClick={leaveAsGuest}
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
                    onClick={leaveAsGuest}
                  >
                    Skip and explore as guest{" "}
                    <SiteIcon name="arrow" size={15} />
                  </button>
                )}
                {cameraEnabled && (
                  <div className="gate-camera-controls">
                    <button
                      type="button"
                      onClick={() => {
                        setCameraEnabled(false);
                        setShowPreview(false);
                      }}
                    >
                      <SiteIcon name="close" size={15} /> Stop camera
                    </button>
                    {camera.phase === "error" && (
                      <button
                        type="button"
                        onClick={() => {
                          setCameraEnabled(false);
                          setShowPreview(false);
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
                {inputMode === "ghost" && awake && !cameraEnabled && !busy && (
                  <button
                    type="button"
                    className="gate-gesture-link"
                    onClick={() => setCameraEnabled(true)}
                  >
                    Activate Ghost Hand <SiteIcon name="scan" size={15} />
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
              Camera frames stay on-device, with no camera pixels shown by
              default. Voice is optional; browser-service voice may process
              audio remotely. Neither gesture nor voice authenticates a person
              or authorizes transactions. Wallet verification is local to this
              tab.
            </p>
          </div>
        </div>
      </div>
    </dialog>
  );
}
