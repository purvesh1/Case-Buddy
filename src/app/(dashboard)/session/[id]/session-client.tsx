"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  LiveKitRoom,
  RoomAudioRenderer,
  useLocalParticipant,
  useRoomContext,
  useConnectionState,
} from "@livekit/components-react";
import { ConnectionState } from "livekit-client";
import { CaseBriefPanel } from "@/components/session/case-brief-panel";
import { VoiceInterface } from "@/components/session/voice-interface";
import { ExhibitsPanel } from "@/components/session/exhibits-panel";
import { useSessionTimer } from "@/hooks/use-session-timer";
import { endSession } from "@/server/actions/session";
import type { Case } from "@/types";

interface Props {
  sessionId: string;
  caseData: Case;
}

export function SessionClient({ sessionId, caseData }: Props) {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [wsUrl, setWsUrl] = useState("");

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
        setToken(data.token);
        setWsUrl(data.wsUrl);
      })
      .catch((err) => {
        console.error("[session] Failed to get LiveKit token:", err);
      });
  }, [sessionId, caseData.id]);

  if (!token || !wsUrl) {
    return (
      <div className="flex h-[calc(100vh-3.5rem)] items-center justify-center">
        <p className="text-[13px] text-muted-foreground/50">Connecting to session...</p>
      </div>
    );
  }

  return (
    <LiveKitRoom
      token={token}
      serverUrl={wsUrl}
      connect={true}
      audio={true}
      video={false}
    >
      {/* This handles all room audio playback — no manual track.attach() */}
      <RoomAudioRenderer />
      <SessionLayout sessionId={sessionId} caseData={caseData} router={router} />
    </LiveKitRoom>
  );
}

function SessionLayout({
  sessionId,
  caseData,
  router,
}: {
  sessionId: string;
  caseData: Case;
  router: ReturnType<typeof useRouter>;
}) {
  const timer = useSessionTimer();
  const connectionState = useConnectionState();
  const { localParticipant, isMicrophoneEnabled } = useLocalParticipant();
  const room = useRoomContext();
  const [isEnding, setIsEnding] = useState(false);

  // Start timer when connected
  useEffect(() => {
    if (connectionState === ConnectionState.Connected) {
      timer.start();
    }
  }, [connectionState, timer.start]);

  const handleToggleMute = () => {
    localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled);
  };

  const handleEndSession = async () => {
    if (isEnding) return;
    setIsEnding(true);
    timer.pause();
    room.disconnect();
    await endSession(sessionId, timer.seconds);
    router.push(`/session/${sessionId}/synthesis`);
  };

  return (
    <div className="flex h-[calc(100vh-3.5rem)]">
      <aside className="w-[300px] shrink-0 bg-surface-low/40 hidden lg:block overflow-hidden">
        <CaseBriefPanel caseData={caseData} />
      </aside>

      <main className="flex-1 bg-background grain relative overflow-hidden">
        <VoiceInterface
          connectionState={connectionState}
          isMicrophoneEnabled={isMicrophoneEnabled}
          timerFormatted={timer.formatted}
          onEndSession={handleEndSession}
          onToggleMute={handleToggleMute}
        />
      </main>

      <aside className="w-[280px] shrink-0 bg-surface-low/40 hidden lg:block overflow-hidden">
        <ExhibitsPanel caseData={caseData} />
      </aside>
    </div>
  );
}
