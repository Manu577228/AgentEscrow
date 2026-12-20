export type VoiceCommand =
  "wake" | "wallet" | "guest" | "verify" | "enter-guest" | "stop";
export type VoiceMode = "local" | "browser";
export type VoicePhase =
  "off" | "starting" | "listening" | "ended" | "error" | "preparing";
export type VoiceState = {
  phase: VoicePhase;
  mode: VoiceMode | null;
  speaking: boolean;
  message: string;
  lastCommand: VoiceCommand | null;
};

export const VOICE_PHRASES: Record<VoiceCommand, string> = {
  wake: "Agent wake",
  wallet: "Agent choose wallet",
  guest: "Agent choose guest",
  verify: "Agent verify wallet",
  "enter-guest": "Agent enter as guest",
  stop: "Agent stop listening",
};

export function parseVoiceCommand(transcript: string): VoiceCommand | null {
  // Use whole, prefixed commands. Never match substrings or instructions in
  // ambient conversation. No phrase can authorize a ledger transaction.
  const phrase = transcript
    .toLowerCase()
    .trim()
    .replace(/[.!?]+$/, "")
    .replace(/\s+/g, " ");
  if (phrase === "wake agentgate" || phrase === "wake agent gate")
    return "wake";
  const command = phrase.replace(/^(agent gate|agentgate|agent) /, "");
  if (command === phrase) return null;
  switch (command) {
    case "wake":
      return "wake";
    case "choose wallet":
      return "wallet";
    case "choose guest":
      return "guest";
    case "verify wallet":
      return "verify";
    case "enter as guest":
    case "continue as guest":
      return "enter-guest";
    case "stop listening":
      return "stop";
    default:
      return null;
  }
}

type SpeechResult = {
  isFinal: boolean;
  length: number;
  [i: number]: { transcript: string };
};
type RecognitionEvent = {
  resultIndex: number;
  results: { length: number; [i: number]: SpeechResult };
};
type SpeechError = { error: string };
type PackOptions = { langs: string[]; processLocally: boolean };
export type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  processLocally?: boolean;
  onstart: (() => void) | null;
  onspeechstart: (() => void) | null;
  onspeechend: (() => void) | null;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: ((event: SpeechError) => void) | null;
  onend: (() => void) | null;
  start(): void;
  abort(): void;
};
export type RecognitionConstructor = {
  new (): Recognition;
  available?: (options: PackOptions) => Promise<string>;
  install?: (options: PackOptions) => Promise<boolean>;
};
export function getRecognitionConstructor():
  | RecognitionConstructor
  | undefined {
  if (typeof window === "undefined") return undefined;
  const w = window as unknown as {
    SpeechRecognition?: RecognitionConstructor;
    webkitSpeechRecognition?: RecognitionConstructor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

export function supportsLocalVoice(
  ctor: RecognitionConstructor | undefined,
): boolean {
  if (!ctor) return false;
  try {
    return "processLocally" in new ctor();
  } catch {
    return false;
  }
}

export const initialVoiceState: VoiceState = {
  phase: "off",
  mode: null,
  speaking: false,
  message: "Microphone off.",
  lastCommand: null,
};

const LANG = "en-US";
const LISTEN_LIMIT = 90_000;
const errorMessage = (error: string, mode: VoiceMode) => {
  switch (error) {
    case "not-allowed":
    case "service-not-allowed":
      return "Microphone or speech service permission was denied. Use the buttons or try again.";
    case "audio-capture":
      return "No usable microphone was found. Check your device settings.";
    case "language-not-supported":
      return mode === "local"
        ? "On-device English recognition is unavailable. Install the English language pack if supported, or choose a different input."
        : "This browser does not support English speech recognition.";
    case "network":
      return mode === "local"
        ? "On-device speech recognition is unavailable. No browser-service fallback was started."
        : "The browser speech service could not be reached. Try again or use another input.";
    case "no-speech":
      return "No speech was detected. Start listening again when ready.";
    default:
      return "Voice recognition stopped. Try again or use another input.";
  }
};

/** An explicitly started, bounded session. No raw transcripts are retained. */
export class GateVoiceController {
  private current: Recognition | null = null;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private generation = 0;
  private state: VoiceState = initialVoiceState;
  private getConstructor: () => RecognitionConstructor | undefined;
  private onUpdate: (state: VoiceState) => void;
  private onCommand: (command: VoiceCommand) => void;
  constructor(
    getConstructor: () => RecognitionConstructor | undefined,
    onUpdate: (state: VoiceState) => void,
    onCommand: (command: VoiceCommand) => void,
  ) {
    this.getConstructor = getConstructor;
    this.onUpdate = onUpdate;
    this.onCommand = onCommand;
  }
  private update(patch: Partial<VoiceState>) {
    this.state = { ...this.state, ...patch };
    this.onUpdate(this.state);
  }
  private release() {
    this.generation++;
    clearTimeout(this.timer);
    this.timer = undefined;
    const recognizer = this.current;
    this.current = null;
    if (!recognizer) return;
    recognizer.onstart = null;
    recognizer.onspeechstart = null;
    recognizer.onspeechend = null;
    recognizer.onresult = null;
    recognizer.onerror = null;
    recognizer.onend = null;
    try {
      recognizer.abort();
    } catch {
      /* already inactive */
    }
  }
  stop(message = "Microphone off.") {
    this.release();
    this.update({ ...initialVoiceState, message });
  }
  dispose() {
    this.release();
  }
  async prepareLocal() {
    this.release();
    const generation = this.generation;
    const ctor = this.getConstructor();
    if (
      !ctor ||
      !supportsLocalVoice(ctor) ||
      !ctor.available ||
      !ctor.install
    ) {
      this.update({
        ...initialVoiceState,
        phase: "error",
        mode: "local",
        message:
          "This browser cannot install an on-device speech language pack.",
      });
      return;
    }
    this.update({
      ...initialVoiceState,
      phase: "preparing",
      mode: "local",
      message: "Checking the English language pack…",
    });
    try {
      const options = { langs: [LANG], processLocally: true };
      const available = await ctor.available(options);
      if (generation !== this.generation) return;
      if (available === "available") {
        this.update({
          phase: "off",
          message: "English pack ready. Press Start private voice when ready.",
        });
      } else if (available === "downloadable") {
        this.update({
          message:
            "Downloading the browser's English language pack. Microphone stays off.",
        });
        const installed = await ctor.install(options);
        if (generation !== this.generation) return;
        this.update({
          phase: installed ? "off" : "error",
          message: installed
            ? "English pack installed. Press Start private voice."
            : "Language pack installation failed.",
        });
      } else {
        this.update({
          phase: "error",
          message:
            available === "downloading"
              ? "English pack is downloading. Try again later."
              : "On-device English recognition is not available in this browser.",
        });
      }
    } catch {
      if (generation === this.generation)
        this.update({
          phase: "error",
          message: "Could not prepare private voice. Use another input.",
        });
    }
  }
  start(mode: VoiceMode) {
    this.release();
    this.update({
      ...initialVoiceState,
      phase: "starting",
      mode,
      message: "Requesting microphone permission…",
    });
    const ctor = this.getConstructor();
    if (!ctor) {
      this.update({
        phase: "error",
        message:
          "This browser does not support speech recognition. Use Ghost Hand or keyboard controls.",
      });
      return;
    }
    let recognition: Recognition;
    try {
      recognition = new ctor();
      if (mode === "local") {
        if (!("processLocally" in recognition))
          throw Error(
            "On-device voice is unavailable. No audio was sent to a speech service.",
          );
        recognition.processLocally = true;
        if (!recognition.processLocally)
          throw Error("On-device speech processing could not be enabled.");
      } else if ("processLocally" in recognition) {
        recognition.processLocally = false;
      }
      recognition.lang = LANG;
      recognition.continuous = true;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      this.current = recognition;
      const isCurrent = () => this.current === recognition;
      recognition.onstart = () => {
        if (isCurrent())
          this.update({
            phase: "listening",
            message: "Listening for an Agent command.",
          });
      };
      recognition.onspeechstart = () => {
        if (isCurrent()) this.update({ speaking: true });
      };
      recognition.onspeechend = () => {
        if (isCurrent()) this.update({ speaking: false });
      };
      recognition.onresult = (event) => {
        if (!isCurrent()) return;
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          if (!result?.isFinal || !result.length) continue;
          const command = parseVoiceCommand(result[0].transcript);
          if (!command) {
            this.update({
              message:
                "Command not recognized. Use one of the listed Agent phrases.",
            });
            continue;
          }
          this.update({
            speaking: false,
            lastCommand: command,
            message: "Command recognized.",
          });
          if (command === "stop") this.stop("Voice control stopped.");
          else this.onCommand(command);
          break;
        }
      };
      recognition.onerror = (event) => {
        if (!isCurrent()) return;
        this.release();
        this.update({
          phase: "error",
          speaking: false,
          message: errorMessage(event.error, mode),
        });
      };
      recognition.onend = () => {
        if (!isCurrent()) return;
        this.release();
        this.update({
          phase: "ended",
          speaking: false,
          message: "Listening ended. Start again when ready.",
        });
      };
      this.timer = setTimeout(() => {
        if (!isCurrent()) return;
        this.stop(
          "Voice session timed out after 90 seconds. Start again when ready.",
        );
      }, LISTEN_LIMIT);
      // Called synchronously from an explicit user action. Do not auto-restart.
      recognition.start();
    } catch (error) {
      this.release();
      this.update({
        phase: "error",
        speaking: false,
        message:
          error instanceof Error
            ? error.message
            : "Could not start voice recognition.",
      });
    }
  }
}
