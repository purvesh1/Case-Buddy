"use client";

import { useState, useEffect, useCallback } from "react";

export type VoiceState = "idle" | "listening" | "speaking" | "processing";

export function useMockVoice() {
  const [state, setState] = useState<VoiceState>("idle");
  const [amplitudes, setAmplitudes] = useState<number[]>(
    Array.from({ length: 32 }, () => 0.1)
  );

  // Generate random amplitudes based on state
  useEffect(() => {
    const interval = setInterval(() => {
      setAmplitudes(
        Array.from({ length: 32 }, () => {
          switch (state) {
            case "speaking":
              return 0.3 + Math.random() * 0.7;
            case "listening":
              return 0.05 + Math.random() * 0.2;
            case "processing":
              return 0.1 + Math.random() * 0.3;
            default:
              return 0.05 + Math.random() * 0.05;
          }
        })
      );
    }, 100);

    return () => clearInterval(interval);
  }, [state]);

  const startListening = useCallback(() => setState("listening"), []);
  const startSpeaking = useCallback(() => setState("speaking"), []);
  const startProcessing = useCallback(() => setState("processing"), []);
  const stop = useCallback(() => setState("idle"), []);

  // Auto-cycle through states for demo
  useEffect(() => {
    const cycle = [
      { state: "listening" as VoiceState, duration: 4000 },
      { state: "processing" as VoiceState, duration: 2000 },
      { state: "speaking" as VoiceState, duration: 6000 },
      { state: "idle" as VoiceState, duration: 1500 },
    ];

    let currentIndex = 0;
    let timeout: NodeJS.Timeout;

    const next = () => {
      const step = cycle[currentIndex];
      setState(step.state);
      currentIndex = (currentIndex + 1) % cycle.length;
      timeout = setTimeout(next, step.duration);
    };

    timeout = setTimeout(next, 1000);
    return () => clearTimeout(timeout);
  }, []);

  return {
    state,
    amplitudes,
    startListening,
    startSpeaking,
    startProcessing,
    stop,
  };
}
