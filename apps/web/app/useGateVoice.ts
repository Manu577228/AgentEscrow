"use client";

import { useEffect, useRef, useState } from "react";
import {
  GateVoiceController,
  getRecognitionConstructor,
  initialVoiceState,
  supportsLocalVoice,
  type VoiceCommand,
} from "./voice-input";

export function useGateVoice(onCommand: (command: VoiceCommand) => void) {
  const callback = useRef(onCommand);
  const [state, setState] = useState(initialVoiceState);
  const [support, setSupport] = useState({
    recognition: false,
    local: false,
    pack: false,
  });
  const controller = useRef<GateVoiceController | null>(null);
  if (!controller.current) {
    controller.current = new GateVoiceController(
      getRecognitionConstructor,
      setState,
      (command) => callback.current(command),
    );
  }
  const voice = controller.current;
  useEffect(() => {
    callback.current = onCommand;
  }, [onCommand]);
  useEffect(() => {
    const ctor = getRecognitionConstructor();
    setSupport({
      recognition: Boolean(ctor),
      local: supportsLocalVoice(ctor),
      pack: Boolean(ctor?.available && ctor?.install),
    });
    function hide() {
      if (document.hidden)
        voice.stop("Microphone stopped while the tab was hidden.");
    }
    document.addEventListener("visibilitychange", hide);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      voice.dispose();
    };
  }, [voice]);
  return {
    state,
    support,
    start: (mode: "local" | "browser") => voice.start(mode),
    stop: (message?: string) => voice.stop(message),
    prepareLocal: () => voice.prepareLocal(),
  };
}
