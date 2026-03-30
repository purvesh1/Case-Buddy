"use client";

import { Mic, MicOff, Square } from "lucide-react";
import { Waveform } from "./waveform";
import type { VoiceState } from "@/types";

const stateConfig: Record<VoiceState, { label: string; sublabel: string }> = {
  idle: { label: "Connecting", sublabel: "Setting up your session" },
  listening: { label: "Your Turn", sublabel: "Speak your response" },
  speaking: { label: "Interviewer", sublabel: "Listening to the interviewer" },
  processing: { label: "Thinking", sublabel: "Preparing a follow-up" },
};

interface VoiceInterfaceProps {
  state: VoiceState;
  amplitudes: number[];
  timerFormatted: string;
  isMuted?: boolean;
  onEndSession: () => void;
  onToggleMute?: () => void;
}

export function VoiceInterface({
  state,
  amplitudes,
  timerFormatted,
  isMuted = false,
  onEndSession,
  onToggleMute,
}: VoiceInterfaceProps) {
  const config = stateConfig[state];

  return (
    <div className="flex h-full flex-col items-center justify-center gap-10 p-8 relative">
      {/* Ambient glow behind everything */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div
          className="w-[400px] h-[400px] rounded-full blur-[120px] transition-all duration-1000"
          style={{
            background:
              state === "speaking"
                ? "radial-gradient(circle, rgba(74, 124, 89, 0.08) 0%, transparent 70%)"
                : state === "listening"
                ? "radial-gradient(circle, rgba(107, 158, 120, 0.06) 0%, transparent 70%)"
                : "radial-gradient(circle, rgba(107, 158, 120, 0.02) 0%, transparent 70%)",
          }}
        />
      </div>

      {/* Timer */}
      <div className="relative text-center space-y-1">
        <p className="heading-serif text-[48px] font-extralight tabular-nums tracking-tight text-foreground/80">
          {timerFormatted}
        </p>
      </div>

      {/* Waveform */}
      <div className="relative py-2">
        <Waveform amplitudes={amplitudes} state={state} />
      </div>

      {/* Status */}
      <div className="text-center space-y-1.5">
        <div className="flex items-center justify-center gap-2">
          <span
            className={`h-1.5 w-1.5 rounded-full transition-colors duration-300 ${
              state === "idle"
                ? "bg-muted-foreground/30"
                : state === "listening"
                ? "bg-sage"
                : state === "speaking"
                ? "bg-sage"
                : "bg-warm"
            }`}
            style={{
              animation: state !== "idle" ? "pulse-soft 2s ease-in-out infinite" : "none",
            }}
          />
          <span className="text-[13px] font-medium">{config.label}</span>
        </div>
        <p className="text-[11px] text-muted-foreground/50">{config.sublabel}</p>
      </div>

      {/* Mic button */}
      <button
        onClick={onToggleMute}
        className={`relative flex h-14 w-14 items-center justify-center rounded-full transition-all duration-300 ${
          !isMuted
            ? "gradient-primary text-white shadow-ambient-sm"
            : "bg-surface-high text-muted-foreground hover:text-foreground hover:bg-surface-highest"
        }`}
        aria-label={isMuted ? "Unmute microphone" : "Mute microphone"}
      >
        {!isMuted && state === "listening" && (
          <span className="absolute inset-0 rounded-full gradient-primary opacity-20 animate-ping" />
        )}
        {isMuted ? (
          <MicOff className="h-5 w-5" />
        ) : (
          <Mic className="h-5 w-5 relative z-10" />
        )}
      </button>

      {/* End session */}
      <button
        onClick={onEndSession}
        className="flex items-center gap-2 px-5 py-2 rounded-lg text-[12px] font-medium text-destructive/60 hover:text-destructive hover:bg-destructive/5 transition-all duration-200"
      >
        <Square className="h-3 w-3" />
        End Session
      </button>
    </div>
  );
}
