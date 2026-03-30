"use client";

import { Mic, MicOff, PhoneOff } from "lucide-react";
import {
  useVoiceAssistant,
  BarVisualizer,
  useTracks,
} from "@livekit/components-react";
import { ConnectionState, Track } from "livekit-client";

interface VoiceInterfaceProps {
  connectionState: ConnectionState;
  isMicrophoneEnabled: boolean;
  timerFormatted: string;
  onEndSession: () => void;
  onToggleMute: () => void;
}

export function VoiceInterface({
  connectionState,
  isMicrophoneEnabled,
  timerFormatted,
  onEndSession,
  onToggleMute,
}: VoiceInterfaceProps) {
  const { state: agentState, audioTrack: agentAudioTrack } = useVoiceAssistant();
  const isConnected = connectionState === ConnectionState.Connected;
  const isMuted = !isMicrophoneEnabled;

  // Get local mic track so visualizer reacts to user's voice too
  const localTracks = useTracks([Track.Source.Microphone]);
  const localMicTrack = localTracks.find((t) => t.participant.isLocal);

  const isSpeaking = agentState === "speaking";
  const isListening = agentState === "listening";

  // Swap visualizer source: user mic when listening, agent audio when speaking
  const activeTrack = isListening && localMicTrack ? localMicTrack : agentAudioTrack;

  const stateLabel = !isConnected
    ? "Connecting"
    : isMuted
      ? "Muted"
      : isSpeaking
        ? "Interviewer"
        : isListening
          ? "Your Turn"
          : agentState === "thinking"
            ? "Thinking"
            : "Connected";

  const stateSublabel = !isConnected
    ? "Setting up your session"
    : isMuted
      ? "Tap microphone to unmute"
      : isSpeaking
        ? "Listening to the interviewer"
        : isListening
          ? "Speak your response"
          : agentState === "thinking"
            ? "Preparing a follow-up"
            : "Waiting for interviewer";

  return (
    <div className="flex h-full flex-col items-center justify-center relative select-none">
      {/* Reactive ambient — scales with agent state */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
        <div
          className="rounded-full blur-[100px] transition-all duration-[1200ms] ease-out"
          style={{
            width: isSpeaking ? 500 : isListening ? 360 : 200,
            height: isSpeaking ? 500 : isListening ? 360 : 200,
            background: isSpeaking
              ? "radial-gradient(circle, rgba(74, 124, 89, 0.12) 0%, rgba(157, 211, 170, 0.04) 60%, transparent 100%)"
              : isListening
                ? "radial-gradient(circle, rgba(107, 158, 120, 0.07) 0%, transparent 70%)"
                : "radial-gradient(circle, rgba(107, 158, 120, 0.02) 0%, transparent 70%)",
            opacity: isMuted ? 0.3 : 1,
          }}
        />
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center gap-8">
        {/* Timer */}
        <p
          className="heading-serif tabular-nums tracking-tight transition-colors duration-500"
          style={{
            fontSize: "clamp(2.5rem, 5vw, 3.5rem)",
            lineHeight: 1,
            color: isConnected
              ? "var(--foreground)"
              : "color-mix(in srgb, var(--foreground) 40%, transparent)",
          }}
        >
          {timerFormatted}
        </p>

        {/* LiveKit BarVisualizer — swaps between agent audio and user mic */}
        <div
          className="h-[72px] w-[280px] transition-opacity duration-500"
          style={{ opacity: isMuted ? 0.25 : 1 }}
        >
          {activeTrack ? (
            <BarVisualizer
              trackRef={activeTrack}
              state={agentState}
              barCount={48}
              options={{ minHeight: 2 }}
            />
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="flex gap-[4px] items-center">
                {Array.from({ length: 48 }, (_, i) => (
                  <div
                    key={i}
                    className="w-[2.5px] rounded-full bg-sage/10"
                    style={{ height: 3 }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* State indicator */}
        <div className="flex flex-col items-center gap-1" aria-live="polite" aria-atomic="true">
          <div className="flex items-center gap-2">
            <span
              className={`h-1.5 w-1.5 rounded-full transition-colors duration-300 ${
                !isConnected
                  ? "bg-muted-foreground/30"
                  : isSpeaking || isListening
                    ? "bg-sage animate-[pulse-soft_2s_ease-in-out_infinite]"
                    : agentState === "thinking"
                      ? "bg-warm animate-[pulse-soft_1s_ease-in-out_infinite]"
                      : "bg-muted-foreground/30"
              }`}
            />
            <span className="text-[13px] font-semibold tracking-wide">
              {stateLabel}
            </span>
          </div>
          <p className="text-[11px] text-muted-foreground/50">
            {stateSublabel}
          </p>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-5 mt-2">
          <button
            onClick={onEndSession}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-destructive/8 text-destructive/50 hover:bg-destructive/15 hover:text-destructive transition-all duration-200"
            aria-label="End session"
          >
            <PhoneOff className="h-4 w-4" />
          </button>

          <button
            onClick={onToggleMute}
            className={`relative flex h-16 w-16 items-center justify-center rounded-full transition-all duration-300 ${
              isMuted
                ? "bg-surface-highest text-muted-foreground hover:text-foreground"
                : "gradient-primary text-white shadow-ambient-sm"
            }`}
            aria-label={isMuted ? "Unmute microphone" : "Mute microphone"}
          >
            {!isMuted && isListening && (
              <span className="absolute inset-[-3px] rounded-full border-2 border-sage/30 animate-[breathe_3s_ease-in-out_infinite]" />
            )}
            {isMuted ? (
              <MicOff className="h-5 w-5" />
            ) : (
              <Mic className="h-5 w-5 relative z-10" />
            )}
          </button>

          <div className="w-11" />
        </div>
      </div>
    </div>
  );
}
