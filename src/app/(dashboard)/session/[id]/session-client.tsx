"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CaseBriefPanel } from "@/components/session/case-brief-panel";
import { VoiceInterface } from "@/components/session/voice-interface";
import { ExhibitsPanel } from "@/components/session/exhibits-panel";
import { useLiveKitVoice } from "@/hooks/use-livekit-voice";
import { useSessionTimer } from "@/hooks/use-session-timer";
import { endSession } from "@/server/actions/session";
import type { Case } from "@/types";

interface Props {
  sessionId: string;
  caseData: Case;
}

export function SessionClient({ sessionId, caseData }: Props) {
  const router = useRouter();
  const timer = useSessionTimer();
  const [token, setToken] = useState("");
  const [wsUrl, setWsUrl] = useState("");
  const [isEnding, setIsEnding] = useState(false);

  const tokenFetched = useRef(false);
  useEffect(() => {
    if (tokenFetched.current) return;
    tokenFetched.current = true;
    fetch("/api/livekit/token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId, caseId: caseData.id }),
    })
      .then((res) => {
        if (!res.ok) throw new Error(`Token request failed: ${res.status}`);
        return res.json();
      })
      .then((data) => {
        console.log("[session] Got LiveKit token, connecting to room:", data.roomName);
        setToken(data.token);
        setWsUrl(data.wsUrl);
      })
      .catch((err) => {
        console.error("[session] Failed to get LiveKit token:", err);
      });
  }, [sessionId, caseData.id]);

  const { state, amplitudes, isConnected, isMuted, disconnect, toggleMute } =
    useLiveKitVoice({ token, wsUrl });

  useEffect(() => {
    if (isConnected) timer.start();
  }, [isConnected, timer.start]);

  const handleEndSession = async () => {
    if (isEnding) return;
    setIsEnding(true);
    timer.pause();
    disconnect();
    await endSession(sessionId, timer.seconds);
    router.push(`/session/${sessionId}/synthesis`);
  };

  return (
    <div className="flex h-[calc(100vh-3.5rem)]">
      {/* Left: Case Brief — reference panel */}
      <aside className="w-[300px] shrink-0 bg-surface-low/40 hidden lg:block overflow-hidden">
        <CaseBriefPanel caseData={caseData} />
      </aside>

      {/* Center: Voice Interface — the stage */}
      <main className="flex-1 bg-background grain relative overflow-hidden">
        <VoiceInterface
          state={state}
          amplitudes={amplitudes}
          timerFormatted={timer.formatted}
          isMuted={isMuted}
          onEndSession={handleEndSession}
          onToggleMute={toggleMute}
        />
      </main>

      {/* Right: Exhibits — reference panel */}
      <aside className="w-[280px] shrink-0 bg-surface-low/40 hidden lg:block overflow-hidden">
        <ExhibitsPanel caseData={caseData} />
      </aside>
    </div>
  );
}
