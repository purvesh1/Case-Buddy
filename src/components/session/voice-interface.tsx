"use client";

import { Mic, MicOff, PhoneOff } from "lucide-react";
import { Waveform } from "./waveform";
import type { VoiceState } from "@/types";

const stateConfig: Record<
  VoiceState,
  { label: string; sublabel: string; dotClass: string }
> = {
  idle: {
    label: "Connecting",
    sublabel: "Setting up your session",
    dotClass: "bg-muted-foreground/30",
  },
  listening: {
    label: "Your Turn",
    sublabel: "Speak your response",
    dotClass: "bg-sage animate-[pulse-soft_2s_ease-in-out_infinite]",
  },
  speaking: {
    label: "Interviewer",
    sublabel: "Listening to the interviewer",
    dotClass: "bg-sage animate-[pulse-soft_1.4s_ease-in-out_infinite]",
  },
  processing: {
    label: "Thinking",
    sublabel: "Preparing a follow-up",
    dotClass: "bg-warm animate-[pulse-soft_1s_ease-in-out_infinite]",
  },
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
  const isLive = state === "listening" || state === "speaking";

  return (
    <div className="flex h-full flex-col items-center justify-center relative select-none">
      {/* Reactive ambient — intensity driven by actual voice state */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
        <div
          className="rounded-full blur-[100px] transition-all duration-[1200ms] ease-out"
          style={{
            width: state === "speaking" ? 500 : state === "listening" ? 360 : 200,
            height: state === "speaking" ? 500 : state === "listening" ? 360 : 200,
            background:
              state === "speaking"
                ? "radial-gradient(circle, rgba(74, 124, 89, 0.12) 0%, rgba(157, 211, 170, 0.04) 60%, transparent 100%)"
                : state === "listening"
                  ? "radial-gradient(circle, rgba(107, 158, 120, 0.07) 0%, transparent 70%)"
                  : "radial-gradient(circle, rgba(107, 158, 120, 0.02) 0%, transparent 70%)",
            opacity: isMuted ? 0.3 : 1,
          }}
        />
      </div>

      {/* Content stack */}
      <div className="relative z-10 flex flex-col items-center gap-8">
        {/* Timer — large editorial serif, the anchor */}
        <div className="text-center">
          <p
            className="heading-serif tabular-nums tracking-tight transition-colors duration-500"
            style={{
              fontSize: "clamp(2.5rem, 5vw, 3.5rem)",
              lineHeight: 1,
              color: isLive
                ? "var(--foreground)"
                : "color-mix(in srgb, var(--foreground) 40%, transparent)",
            }}
          >
            {timerFormatted}
          </p>
        </div>

        {/* Waveform — the heart of the interface */}
        <div
          className="relative transition-opacity duration-500"
          style={{ opacity: isMuted ? 0.25 : 1 }}
        >
          <Waveform amplitudes={amplitudes} state={state} />
        </div>

        {/* State indicator */}
        <div className="flex flex-col items-center gap-1">
          <div className="flex items-center gap-2">
            <span className={`h-1.5 w-1.5 rounded-full transition-colors duration-300 ${config.dotClass}`} />
            <span className="text-[13px] font-semibold tracking-wide">
              {isMuted ? "Muted" : config.label}
            </span>
          </div>
          <p className="text-[11px] text-muted-foreground/50 transition-opacity duration-300">
            {isMuted ? "Tap microphone to unmute" : config.sublabel}
          </p>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-5 mt-2">
          {/* End session — secondary, always accessible */}
          <button
            onClick={onEndSession}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-destructive/8 text-destructive/50 hover:bg-destructive/15 hover:text-destructive transition-all duration-200"
            aria-label="End session"
          >
            <PhoneOff className="h-4 w-4" />
          </button>

          {/* Mic — primary control */}
          <button
            onClick={onToggleMute}
            className={`relative flex h-16 w-16 items-center justify-center rounded-full transition-all duration-300 ${
              isMuted
                ? "bg-surface-highest text-muted-foreground hover:text-foreground"
                : "gradient-primary text-white shadow-ambient-sm"
            }`}
            aria-label={isMuted ? "Unmute microphone" : "Mute microphone"}
          >
            {/* Live ring — only when actively listening and unmuted */}
            {!isMuted && state === "listening" && (
              <span className="absolute inset-[-3px] rounded-full border-2 border-sage/30 animate-[breathe_3s_ease-in-out_infinite]" />
            )}
            {isMuted ? (
              <MicOff className="h-5 w-5" />
            ) : (
              <Mic className="h-5 w-5 relative z-10" />
            )}
          </button>

          {/* Spacer to balance the layout */}
          <div className="w-11" />
        </div>
      </div>
    </div>
  );
}
