# Phase 2: Gemini Voice Interviewer + AI Feedback — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the mock voice interface with a real Gemini-powered AI case interviewer via LiveKit, then generate structured AI feedback after each session.

**Architecture:** A Python LiveKit Agent runs the Gemini Live API as the interviewer. The Next.js app creates LiveKit rooms via a token API route, connects the browser client, and receives real-time audio. On session end, transcript data is saved to Supabase, then a Supabase Edge Function calls Gemini to analyze the transcript and produce structured feedback.

**Tech Stack:** Python 3.10+ (LiveKit Agent), `livekit-agents[silero,google]~=1.4`, Gemini Live API, `@livekit/components-react` + `livekit-client` (frontend), Supabase Edge Functions (Deno), `@supabase/supabase-js`

---

## File Structure

### New files

```
agent/                              # Python LiveKit agent (separate process)
  agent.py                          # Main agent entrypoint
  pyproject.toml                    # Python dependencies
  .env.local                        # Agent env vars (LIVEKIT_*, GOOGLE_API_KEY, SUPABASE_*)

src/app/api/livekit/token/route.ts  # Token generation API route
src/hooks/use-livekit-voice.ts      # LiveKit voice hook (replaces use-mock-voice)
src/server/actions/session.ts       # Server Actions for session lifecycle
supabase/functions/generate-feedback/index.ts  # Edge Function for AI feedback
```

### Modified files

```
src/app/(dashboard)/session/[id]/session-client.tsx  # Wire to real LiveKit
src/app/(dashboard)/session/[id]/page.tsx            # Route change: [sessionId]
src/app/(dashboard)/session/[id]/synthesis/page.tsx   # Real pipeline polling
src/components/session/voice-interface.tsx            # Import VoiceState from new hook
src/components/session/waveform.tsx                   # Import VoiceState from new hook
src/components/library/case-card.tsx                  # Start button creates session
src/types/index.ts                                    # VoiceState type export
src/db/queries/sessions.ts                            # Add createSession, endSession
.env.local                                            # Add LIVEKIT_*, GOOGLE_API_KEY
```

---

## Phase 2A: Voice Infrastructure

### Task 1: LiveKit Cloud Setup + Environment

**Files:**
- Modify: `.env.local`
- Modify: `agent/.env.local` (create)

- [ ] **Step 1: Create LiveKit Cloud account and project**

Go to https://cloud.livekit.io/, sign up, create a project. Note the API Key, API Secret, and WebSocket URL.

- [ ] **Step 2: Get Google API key**

Go to https://aistudio.google.com/apikey, create an API key for Gemini.

- [ ] **Step 3: Add env vars to Next.js `.env.local`**

Add to the existing `.env.local`:

```
# LiveKit
LIVEKIT_API_KEY=<your-api-key>
LIVEKIT_API_SECRET=<your-api-secret>
NEXT_PUBLIC_LIVEKIT_URL=<wss://your-project.livekit.cloud>

# Gemini (for Edge Function feedback generation)
GOOGLE_API_KEY=<your-google-api-key>
```

- [ ] **Step 4: Install LiveKit CLI**

```bash
brew install livekit-cli
lk cloud auth
```

- [ ] **Step 5: Commit**

```bash
git add .env.local
git commit -m "chore: add LiveKit and Gemini env var placeholders"
```

---

### Task 2: Python LiveKit Agent — Basic Gemini Voice

**Files:**
- Create: `agent/pyproject.toml`
- Create: `agent/agent.py`
- Create: `agent/.env.local`

- [ ] **Step 1: Initialize the Python agent project**

```bash
mkdir -p agent
cd agent
```

Create `agent/pyproject.toml`:

```toml
[project]
name = "case-buddy-agent"
version = "0.1.0"
requires-python = ">=3.10"
dependencies = [
    "livekit-agents[silero,google]~=1.4",
    "livekit-plugins-noise-cancellation~=0.2",
    "python-dotenv",
    "supabase",
]

[build-system]
requires = ["hatchling"]
build-backend = "hatchling.build"
```

- [ ] **Step 2: Create agent/.env.local**

```
LIVEKIT_API_KEY=<same-key>
LIVEKIT_API_SECRET=<same-secret>
LIVEKIT_URL=<wss://your-project.livekit.cloud>
GOOGLE_API_KEY=<your-google-api-key>
SUPABASE_URL=https://yeaeznobyulewrpgmmwu.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>
```

- [ ] **Step 3: Create agent/agent.py with hardcoded case interview prompt**

```python
from dotenv import load_dotenv

from livekit import agents, rtc
from livekit.agents import AgentServer, AgentSession, Agent, room_io
from livekit.plugins import google, noise_cancellation, silero

load_dotenv(".env.local")


class CaseInterviewer(Agent):
    def __init__(self, case_instructions: str = "") -> None:
        default_instructions = """You are a senior case interviewer at a top-tier management consulting firm.
You are conducting a live case interview with a candidate.

RULES:
- Speak naturally and conversationally, as a real interviewer would.
- Present the case scenario clearly, then let the candidate drive the structure.
- Ask probing follow-up questions when the candidate's reasoning is shallow.
- Provide data and exhibits when the candidate asks good questions.
- Gently redirect if the candidate goes off track.
- Keep responses concise — this is a conversation, not a lecture.
- Do NOT use markdown, bullet points, or any formatting in your speech.
- Do NOT break character. You are the interviewer, not an AI assistant."""

        instructions = f"{default_instructions}\n\nCASE CONTEXT:\n{case_instructions}" if case_instructions else default_instructions
        super().__init__(instructions=instructions)


server = AgentServer()


@server.rtc_session(agent_name="case-buddy")
async def case_interview(ctx: agents.JobContext):
    # Read case context from room metadata (set by token API route)
    room_metadata = ctx.room.metadata or ""

    session = AgentSession(
        llm=google.realtime.RealtimeModel(
            voice="Puck",
            input_audio_transcription=google.realtime.InputAudioTranscription(),
            output_audio_transcription=google.realtime.OutputAudioTranscription(),
        ),
        vad=silero.VAD.load(),
    )

    await session.start(
        room=ctx.room,
        agent=CaseInterviewer(case_instructions=room_metadata),
        room_options=room_io.RoomOptions(
            audio_input=room_io.AudioInputOptions(
                noise_cancellation=noise_cancellation.BVC(),
            ),
        ),
    )

    await session.generate_reply(
        instructions="Introduce yourself briefly and present the case scenario. Ask the candidate how they'd like to approach it."
    )


if __name__ == "__main__":
    agents.cli.run_app(server)
```

- [ ] **Step 4: Install dependencies and download model files**

```bash
cd agent
uv sync
uv run agent.py download-files
```

- [ ] **Step 5: Test in console mode**

```bash
uv run agent.py console
```

Verify: You can speak to the agent and it responds as a case interviewer.

- [ ] **Step 6: Test in dev mode**

```bash
uv run agent.py dev
```

Open the LiveKit Playground, set agent name to `case-buddy`, verify voice works in browser.

- [ ] **Step 7: Commit**

```bash
git add agent/
git commit -m "feat: add Python LiveKit agent with Gemini case interviewer"
```

---

### Task 3: Add `ai_instructions` Column to Cases Table

**Files:**
- Migration via Supabase MCP

- [ ] **Step 1: Apply migration to add column**

Via Supabase MCP `apply_migration`:

```sql
ALTER TABLE public.cases ADD COLUMN ai_instructions TEXT;
```

- [ ] **Step 2: Seed AI instructions for all 12 cases**

Via Supabase MCP `execute_sql` — update each case with interviewer-specific instructions. Example for the first case:

```sql
UPDATE public.cases SET ai_instructions =
'You are interviewing the candidate on an M&A case. The client is a mid-cap PE firm evaluating the acquisition of Sterling Asset Management, a boutique wealth management firm managing approximately $4.2 billion in AUM.

Key data to reveal when asked:
- Sterling serves high-net-worth individuals in the Northeast US
- Average account size: $2.5 million
- Client retention rate: 96%
- AUM growth: 12% annually over past 5 years
- Blended fee rate: 82 basis points (premium positioning)
- Revenue: $34.4 million last year
- EBITDA margins: 35%

Guide the candidate through strategic rationale, financial attractiveness, synergies, and integration risks. Push back if they skip risk assessment.'
WHERE title = 'The Sterling Asset Acquisition';
```

Repeat for all 12 cases with case-specific data and interviewer guidance.

- [ ] **Step 3: Update getCaseById to include ai_instructions**

In `src/db/queries/cases.ts`, add `aiInstructions` to the return type and mapping.

- [ ] **Step 4: Commit**

```bash
git add src/db/queries/cases.ts
git commit -m "feat: add ai_instructions column to cases table"
```

---

### Task 4: Session Creation Server Action

**Files:**
- Create: `src/server/actions/session.ts`
- Modify: `src/db/queries/sessions.ts`

- [ ] **Step 1: Add createSession to sessions query file**

In `src/db/queries/sessions.ts`:

```typescript
export async function createSession(caseId: string): Promise<string | null> {
  const authUser = await getAuthUser();
  if (!authUser) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("sessions")
    .insert({
      case_id: caseId,
      user_id: authUser.id,
      status: "active",
    })
    .select("id")
    .single();

  if (error || !data) return null;
  return data.id;
}

export async function updateSessionStatus(
  sessionId: string,
  status: "active" | "synthesizing" | "completed",
  durationSeconds?: number
): Promise<void> {
  const supabase = await createClient();
  const update: Record<string, unknown> = { status };
  if (status === "synthesizing" || status === "completed") {
    update.completed_at = new Date().toISOString();
  }
  if (durationSeconds !== undefined) {
    update.duration_seconds = durationSeconds;
  }
  await supabase.from("sessions").update(update).eq("id", sessionId);
}
```

- [ ] **Step 2: Create session Server Action**

Create `src/server/actions/session.ts`:

```typescript
"use server";

import { createSession, updateSessionStatus } from "@/db/queries/sessions";
import { getCaseById } from "@/db/queries/cases";

export async function startSession(caseId: string): Promise<{ sessionId: string } | { error: string }> {
  const caseData = await getCaseById(caseId);
  if (!caseData) return { error: "Case not found" };

  const sessionId = await createSession(caseId);
  if (!sessionId) return { error: "Failed to create session" };

  return { sessionId };
}

export async function endSession(
  sessionId: string,
  durationSeconds: number
): Promise<void> {
  await updateSessionStatus(sessionId, "synthesizing", durationSeconds);
}
```

- [ ] **Step 3: Commit**

```bash
git add src/server/actions/session.ts src/db/queries/sessions.ts
git commit -m "feat: add session creation and lifecycle server actions"
```

---

### Task 5: LiveKit Token API Route

**Files:**
- Create: `src/app/api/livekit/token/route.ts`

- [ ] **Step 1: Install LiveKit server SDK**

```bash
npm install livekit-server-sdk
```

- [ ] **Step 2: Create the token route**

Create `src/app/api/livekit/token/route.ts`:

```typescript
import { AccessToken, RoomServiceClient } from "livekit-server-sdk";
import { getAuthUser } from "@/lib/supabase/auth";
import { getCaseById } from "@/db/queries/cases";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const authUser = await getAuthUser();
  if (!authUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { sessionId, caseId } = await req.json();
  if (!sessionId || !caseId) {
    return NextResponse.json({ error: "Missing sessionId or caseId" }, { status: 400 });
  }

  const caseData = await getCaseById(caseId);
  if (!caseData) {
    return NextResponse.json({ error: "Case not found" }, { status: 404 });
  }

  const apiKey = process.env.LIVEKIT_API_KEY!;
  const apiSecret = process.env.LIVEKIT_API_SECRET!;
  const wsUrl = process.env.NEXT_PUBLIC_LIVEKIT_URL!;

  const roomName = `session-${sessionId}`;

  // Build room metadata with case context for the agent
  const roomMetadata = JSON.stringify({
    sessionId,
    caseId,
    caseTitle: caseData.title,
    caseInstructions: caseData.aiInstructions || caseData.description,
  });

  // Create access token for the participant
  const at = new AccessToken(apiKey, apiSecret, {
    identity: authUser.id,
    name: authUser.email ?? "Candidate",
  });

  at.addGrant({
    roomJoin: true,
    room: roomName,
    canPublish: true,
    canSubscribe: true,
  });

  // Create the room with metadata and agent dispatch
  const roomService = new RoomServiceClient(wsUrl, apiKey, apiSecret);
  await roomService.createRoom({
    name: roomName,
    metadata: roomMetadata,
    agentDispatches: [{ agentName: "case-buddy" }],
  });

  const token = await at.toJwt();

  return NextResponse.json({ token, wsUrl, roomName });
}
```

- [ ] **Step 3: Commit**

```bash
git add src/app/api/livekit/token/route.ts package.json package-lock.json
git commit -m "feat: add LiveKit token generation API route"
```

---

### Task 6: LiveKit Voice Hook

**Files:**
- Create: `src/hooks/use-livekit-voice.ts`
- Modify: `src/types/index.ts`

- [ ] **Step 1: Install LiveKit frontend packages**

```bash
npm install @livekit/components-react livekit-client
```

- [ ] **Step 2: Move VoiceState type to shared types**

In `src/types/index.ts`, add:

```typescript
export type VoiceState = "idle" | "listening" | "speaking" | "processing";
```

- [ ] **Step 3: Create the LiveKit voice hook**

Create `src/hooks/use-livekit-voice.ts`:

```typescript
"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  Room,
  RoomEvent,
  Track,
  RemoteTrackPublication,
  ConnectionState,
} from "livekit-client";
import type { VoiceState } from "@/types";

interface UseLiveKitVoiceOptions {
  token: string;
  wsUrl: string;
}

export function useLiveKitVoice({ token, wsUrl }: UseLiveKitVoiceOptions) {
  const [state, setState] = useState<VoiceState>("idle");
  const [amplitudes, setAmplitudes] = useState<number[]>(
    Array.from({ length: 32 }, () => 0.1)
  );
  const [isConnected, setIsConnected] = useState(false);
  const roomRef = useRef<Room | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animFrameRef = useRef<number>(0);

  // Connect to LiveKit room
  useEffect(() => {
    if (!token || !wsUrl) return;

    const room = new Room();
    roomRef.current = room;

    room.on(RoomEvent.ConnectionStateChanged, (connectionState) => {
      setIsConnected(connectionState === ConnectionState.Connected);
      if (connectionState === ConnectionState.Connected) {
        setState("listening");
      }
    });

    // Track agent speaking via audio track subscriptions
    room.on(RoomEvent.TrackSubscribed, (track, publication, participant) => {
      if (track.kind === Track.Kind.Audio && participant.isAgent) {
        setState("speaking");

        // Set up audio analyser for waveform
        const audioElement = track.attach();
        const audioCtx = new AudioContext();
        const source = audioCtx.createMediaElementSource(audioElement);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 64;
        source.connect(analyser);
        analyser.connect(audioCtx.destination);
        analyserRef.current = analyser;
      }
    });

    room.on(RoomEvent.TrackUnsubscribed, (track, publication, participant) => {
      if (track.kind === Track.Kind.Audio && participant.isAgent) {
        setState("listening");
        analyserRef.current = null;
      }
    });

    // Connect
    room.connect(wsUrl, token).then(async () => {
      // Publish local microphone
      await room.localParticipant.setMicrophoneEnabled(true);
    });

    return () => {
      room.disconnect();
      roomRef.current = null;
    };
  }, [token, wsUrl]);

  // Amplitude animation loop
  useEffect(() => {
    const updateAmplitudes = () => {
      if (analyserRef.current) {
        const data = new Uint8Array(analyserRef.current.frequencyBinCount);
        analyserRef.current.getByteFrequencyData(data);
        const normalized = Array.from(data).slice(0, 32).map((v) => v / 255);
        setAmplitudes(normalized);
      } else {
        // Generate subtle ambient amplitudes based on state
        setAmplitudes(
          Array.from({ length: 32 }, () => {
            switch (state) {
              case "listening":
                return 0.05 + Math.random() * 0.15;
              case "processing":
                return 0.1 + Math.random() * 0.2;
              default:
                return 0.05 + Math.random() * 0.05;
            }
          })
        );
      }
      animFrameRef.current = requestAnimationFrame(updateAmplitudes);
    };

    animFrameRef.current = requestAnimationFrame(updateAmplitudes);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [state]);

  const disconnect = useCallback(() => {
    roomRef.current?.disconnect();
    setState("idle");
  }, []);

  return { state, amplitudes, isConnected, disconnect };
}
```

- [ ] **Step 4: Update voice-interface.tsx and waveform.tsx imports**

In `src/components/session/voice-interface.tsx`, change:
```typescript
import type { VoiceState } from "@/hooks/use-mock-voice";
```
to:
```typescript
import type { VoiceState } from "@/types";
```

Same for `src/components/session/waveform.tsx`.

- [ ] **Step 5: Commit**

```bash
git add src/hooks/use-livekit-voice.ts src/types/index.ts src/components/session/voice-interface.tsx src/components/session/waveform.tsx package.json package-lock.json
git commit -m "feat: add LiveKit voice hook and update VoiceState imports"
```

---

### Task 7: Wire Session Page to LiveKit

**Files:**
- Modify: `src/app/(dashboard)/session/[id]/page.tsx`
- Modify: `src/app/(dashboard)/session/[id]/session-client.tsx`
- Modify: `src/components/library/case-card.tsx`

- [ ] **Step 1: Update session page to use sessionId routing**

The page now receives a session ID, fetches the session + case data, and passes both to the client.

Rewrite `src/app/(dashboard)/session/[id]/page.tsx`:

```typescript
import { getSessionById } from "@/db/queries/sessions";
import { getCaseById } from "@/db/queries/cases";
import { notFound } from "next/navigation";
import { SessionClient } from "./session-client";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function SessionPage({ params }: Props) {
  const { id: sessionId } = await params;
  const session = await getSessionById(sessionId);

  if (!session) notFound();

  const caseData = await getCaseById(session.caseId);
  if (!caseData) notFound();

  return <SessionClient sessionId={sessionId} caseData={caseData} />;
}
```

- [ ] **Step 2: Rewrite session-client.tsx to connect to LiveKit**

```typescript
"use client";

import { useEffect, useState } from "react";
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

  // Fetch LiveKit token on mount
  useEffect(() => {
    fetch("/api/livekit/token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId, caseId: caseData.id }),
    })
      .then((res) => res.json())
      .then((data) => {
        setToken(data.token);
        setWsUrl(data.wsUrl);
      });
  }, [sessionId, caseData.id]);

  const { state, amplitudes, isConnected, disconnect } = useLiveKitVoice({
    token,
    wsUrl,
  });

  // Start timer when connected
  useEffect(() => {
    if (isConnected) timer.start();
  }, [isConnected, timer.start]);

  const handleEndSession = async () => {
    timer.pause();
    disconnect();
    await endSession(sessionId, timer.seconds);
    router.push(`/session/${sessionId}/synthesis`);
  };

  return (
    <div className="flex h-[calc(100vh-3.5rem)] relative">
      <div className="w-[320px] shrink-0 bg-surface-low/50 border-r border-border/30 hidden lg:block">
        <CaseBriefPanel caseData={caseData} />
      </div>
      <div className="flex-1 bg-background grain relative overflow-hidden">
        <VoiceInterface
          state={state}
          amplitudes={amplitudes}
          timerFormatted={timer.formatted}
          onEndSession={handleEndSession}
        />
      </div>
      <div className="w-[300px] shrink-0 bg-surface-low/50 border-l border-border/30 hidden lg:block">
        <ExhibitsPanel caseData={caseData} />
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Update case card "Start" button to create session first**

In `src/components/library/case-card.tsx`, change the Start/Retry link from:
```typescript
<Link href={`/session/${caseItem.id}`} ...>
```
to a button that calls `startSession()` and navigates to `/session/[sessionId]`:

```typescript
"use client";

import { useRouter } from "next/navigation";
import { startSession } from "@/server/actions/session";
// ... rest of imports

// Inside the component:
const router = useRouter();

const handleStart = async () => {
  const result = await startSession(caseItem.id);
  if ("sessionId" in result) {
    router.push(`/session/${result.sessionId}`);
  }
};

// Replace the Link with:
<button
  onClick={handleStart}
  className="flex items-center gap-1 text-[11px] font-medium text-sage/70 hover:text-sage transition-colors duration-200"
>
  {hasFeedback ? "Retry" : "Start"}
  <ArrowUpRight className="h-3 w-3" />
</button>
```

- [ ] **Step 4: Commit**

```bash
git add src/app/(dashboard)/session/ src/components/library/case-card.tsx
git commit -m "feat: wire session page to LiveKit voice"
```

---

### Task 8: Agent Transcript Save on Session End

**Files:**
- Modify: `agent/agent.py`

- [ ] **Step 1: Add transcript saving to the agent**

Update `agent/agent.py` to listen for the session ending and write transcript entries to Supabase:

```python
import json
import os
from supabase import create_client

# After the existing imports and before CaseInterviewer class:

def get_supabase():
    return create_client(
        os.environ["SUPABASE_URL"],
        os.environ["SUPABASE_SERVICE_ROLE_KEY"],
    )

# Add session end callback inside the case_interview function, after session.start():

    @session.on("close")
    async def on_session_close():
        metadata = json.loads(room_metadata) if room_metadata else {}
        session_id = metadata.get("sessionId")
        if not session_id:
            return

        sb = get_supabase()

        # Get conversation history from the session
        history = session.history.to_list()
        entries = []
        offset = 0

        for item in history:
            role = "interviewer" if item.role == "assistant" else "candidate"
            if item.text:
                entries.append({
                    "session_id": session_id,
                    "role": role,
                    "content": item.text,
                    "timestamp_offset": offset,
                })
                # Rough estimate: 150 words per minute speaking
                word_count = len(item.text.split())
                offset += max(1, int(word_count / 2.5))

        if entries:
            sb.table("transcript_entries").insert(entries).execute()
```

- [ ] **Step 2: Test the agent writes transcript data**

Run `uv run agent.py dev`, conduct a short interview via the Playground, then check:

```sql
SELECT * FROM transcript_entries ORDER BY created_at DESC LIMIT 10;
```

- [ ] **Step 3: Commit**

```bash
cd agent && git add agent.py && git commit -m "feat: save transcript to Supabase on session end"
```

---

## Phase 2B: AI Feedback Synthesis

### Task 9: Supabase Edge Function for Feedback Generation

**Files:**
- Create: `supabase/functions/generate-feedback/index.ts`

- [ ] **Step 1: Initialize Supabase functions directory**

```bash
mkdir -p supabase/functions/generate-feedback
```

- [ ] **Step 2: Create the Edge Function**

Create `supabase/functions/generate-feedback/index.ts`:

```typescript
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const { sessionId } = await req.json();
  if (!sessionId) {
    return new Response(JSON.stringify({ error: "Missing sessionId" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  // Fetch session + case + transcript
  const { data: session } = await supabase
    .from("sessions")
    .select("*, cases(*)")
    .eq("id", sessionId)
    .single();

  if (!session) {
    return new Response(JSON.stringify({ error: "Session not found" }), {
      status: 404,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const { data: transcript } = await supabase
    .from("transcript_entries")
    .select("*")
    .eq("session_id", sessionId)
    .order("timestamp_offset", { ascending: true });

  if (!transcript?.length) {
    return new Response(JSON.stringify({ error: "No transcript found" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  // Format transcript for Gemini
  const transcriptText = transcript
    .map((e: any) => `[${e.role.toUpperCase()}]: ${e.content}`)
    .join("\n\n");

  // Count previous attempts for this user+case
  const { count: prevAttempts } = await supabase
    .from("feedback")
    .select("*", { count: "exact", head: true })
    .eq("user_id", session.user_id)
    .eq("case_id", session.case_id);

  const attemptNumber = (prevAttempts ?? 0) + 1;

  // Call Gemini API
  const geminiResponse = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${Deno.env.get("GOOGLE_API_KEY")}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: `You are an expert case interview evaluator. Analyze the following case interview transcript and produce a structured evaluation.

CASE: ${session.cases.title}
COMPANY: ${session.cases.company}
TYPE: ${session.cases.type}
DESCRIPTION: ${session.cases.description}

TRANSCRIPT:
${transcriptText}

Respond with ONLY valid JSON in this exact format (no markdown, no code fences):
{
  "overall_score": <number 0-100>,
  "dimensions": [
    { "name": "Structuring", "score": <number 0-100>, "comment": "<2-3 sentences>" },
    { "name": "Quantitative", "score": <number 0-100>, "comment": "<2-3 sentences>" },
    { "name": "Business Acumen", "score": <number 0-100>, "comment": "<2-3 sentences>" },
    { "name": "Presence", "score": <number 0-100>, "comment": "<2-3 sentences>" }
  ],
  "executive_summary": "<3-4 sentences summarizing overall performance>",
  "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
  "improvements": ["<improvement 1>", "<improvement 2>", "<improvement 3>"],
  "next_steps": ["<next step 1>", "<next step 2>", "<next step 3>"],
  "annotations": [
    { "entry_index": <0-based index in transcript>, "type": "strength|correction|insight", "text": "<brief annotation>" }
  ]
}`,
              },
            ],
          },
        ],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.3,
        },
      }),
    },
  );

  const geminiData = await geminiResponse.json();
  const feedbackText = geminiData.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!feedbackText) {
    return new Response(JSON.stringify({ error: "Gemini returned no content" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const feedback = JSON.parse(feedbackText);

  // Write feedback to database
  const { error: insertError } = await supabase.from("feedback").insert({
    session_id: sessionId,
    case_id: session.case_id,
    user_id: session.user_id,
    attempt_number: attemptNumber,
    attempt_date: new Date().toISOString().split("T")[0],
    overall_score: feedback.overall_score,
    dimensions: feedback.dimensions,
    executive_summary: feedback.executive_summary,
    strengths: feedback.strengths,
    improvements: feedback.improvements,
    next_steps: feedback.next_steps,
  });

  if (insertError) {
    return new Response(JSON.stringify({ error: insertError.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  // Write annotations to transcript entries
  if (feedback.annotations?.length) {
    for (const ann of feedback.annotations) {
      const entry = transcript[ann.entry_index];
      if (entry) {
        await supabase
          .from("transcript_entries")
          .update({ annotation: { type: ann.type, text: ann.text } })
          .eq("id", entry.id);
      }
    }
  }

  // Update session status to completed
  await supabase
    .from("sessions")
    .update({ status: "completed" })
    .eq("id", sessionId);

  return new Response(JSON.stringify({ success: true, attemptNumber }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
```

- [ ] **Step 3: Deploy the Edge Function**

Via Supabase MCP `deploy_edge_function` or:

```bash
supabase functions deploy generate-feedback
```

Set secrets:
```bash
supabase secrets set GOOGLE_API_KEY=<your-key>
```

- [ ] **Step 4: Commit**

```bash
git add supabase/
git commit -m "feat: add Supabase Edge Function for AI feedback generation"
```

---

### Task 10: Wire Synthesis Page to Real Pipeline

**Files:**
- Modify: `src/app/(dashboard)/session/[id]/synthesis/page.tsx`

- [ ] **Step 1: Rewrite synthesis page to trigger Edge Function and poll for completion**

```typescript
"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { createBrowserClient } from "@/lib/supabase/client";
import { PipelineStages, type Stage } from "@/components/synthesis/pipeline-stages";

const initialStages: Stage[] = [
  { label: "Compiling transcript", description: "Extracting and structuring the session conversation.", status: "active" },
  { label: "Evaluating quantitative reasoning", description: "Assessing mathematical accuracy, estimation quality, and analytical rigor.", status: "pending" },
  { label: "Analyzing business acumen", description: "Reviewing framework quality, commercial sense, and strategic thinking.", status: "pending" },
  { label: "Generating synthesis", description: "Building your personalized performance report.", status: "pending" },
];

export default function SynthesisPage() {
  const router = useRouter();
  const params = useParams();
  const sessionId = params.id as string;

  const [stages, setStages] = useState<Stage[]>(initialStages);
  const [progress, setProgress] = useState(8);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function run() {
      const supabase = createBrowserClient();

      // Stage 1: Trigger feedback generation
      setProgress(15);

      const { data, error: fnError } = await supabase.functions.invoke("generate-feedback", {
        body: { sessionId },
      });

      if (cancelled) return;

      if (fnError || !data?.success) {
        setError(fnError?.message || data?.error || "Feedback generation failed");
        return;
      }

      // Animate through stages as feedback is already complete
      const delays = [500, 1500, 3000, 4500];
      const progressValues = [30, 58, 82, 100];

      for (let i = 0; i < 4; i++) {
        await new Promise((r) => setTimeout(r, delays[i]));
        if (cancelled) return;

        setStages((prev) =>
          prev.map((s, idx) =>
            idx <= i ? { ...s, status: "completed" as const }
            : idx === i + 1 ? { ...s, status: "active" as const }
            : s
          )
        );
        setProgress(progressValues[i]);
      }

      // Get case_id from session to navigate to feedback
      const { data: session } = await supabase
        .from("sessions")
        .select("case_id")
        .eq("id", sessionId)
        .single();

      await new Promise((r) => setTimeout(r, 1000));
      if (!cancelled && session) {
        router.push(`/feedback/${session.case_id}`);
      }
    }

    run();
    return () => { cancelled = true; };
  }, [sessionId, router]);

  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center grain relative">
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div
          className="w-[500px] h-[500px] rounded-full blur-[150px] transition-opacity duration-1000"
          style={{
            background: "radial-gradient(circle, rgba(107, 158, 120, 0.06) 0%, transparent 70%)",
            opacity: progress > 50 ? 1 : 0.4,
          }}
        />
      </div>

      <div className="relative z-10 max-w-md w-full px-6 space-y-12 animate-in-up">
        <div className="text-center space-y-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-sage/60">
            Analysis in Progress
          </p>
          <h1 className="heading-serif text-[32px] font-light tracking-tight">
            Synthesis
          </h1>
          <p className="text-[13px] text-muted-foreground/50 max-w-xs mx-auto">
            {error
              ? error
              : "AI agents are evaluating your performance across multiple dimensions."}
          </p>
        </div>

        {!error && (
          <>
            <div className="space-y-2">
              <div className="h-1 w-full rounded-full bg-surface-high overflow-hidden">
                <div
                  className="h-full rounded-full gradient-primary transition-all duration-700 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-[11px] text-muted-foreground/40 text-right tabular-nums">
                {progress}%
              </p>
            </div>
            <PipelineStages stages={stages} />
          </>
        )}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verify `createBrowserClient` exists**

Check `src/lib/supabase/client.ts` exports a browser client function. If it's named differently, update the import.

- [ ] **Step 3: Commit**

```bash
git add src/app/(dashboard)/session/[id]/synthesis/page.tsx
git commit -m "feat: wire synthesis page to real AI feedback pipeline"
```

---

### Task 11: End-to-End Test

- [ ] **Step 1: Start the agent**

```bash
cd agent && uv run agent.py dev
```

- [ ] **Step 2: Start the Next.js app**

```bash
npm run dev
```

- [ ] **Step 3: Full flow test**

1. Log in → go to Library → click "Start" on any case
2. Session page loads → LiveKit connects → agent greets you
3. Have a 2-3 minute conversation with the AI interviewer
4. Click "End Session" → synthesis page triggers feedback generation
5. After ~15-30s, redirects to feedback page with real scores, transcript, and annotations
6. Verify: feedback page shows correct case, real transcript, scored dimensions

- [ ] **Step 4: Verify data in Supabase**

```sql
SELECT * FROM sessions ORDER BY created_at DESC LIMIT 1;
SELECT * FROM transcript_entries ORDER BY created_at DESC LIMIT 20;
SELECT * FROM feedback ORDER BY created_at DESC LIMIT 1;
```

- [ ] **Step 5: Commit any fixes**

```bash
git add -A
git commit -m "fix: end-to-end integration fixes for Phase 2"
```

---

## Summary

| Task | Description | Deps |
|------|-------------|------|
| 1 | LiveKit Cloud + env setup | None |
| 2 | Python agent with Gemini voice | 1 |
| 3 | Add `ai_instructions` to cases | None |
| 4 | Session creation Server Action | None |
| 5 | LiveKit token API route | 1 |
| 6 | LiveKit voice hook | 5 |
| 7 | Wire session page to LiveKit | 2, 3, 4, 5, 6 |
| 8 | Agent transcript save | 2, 7 |
| 9 | Feedback Edge Function | 8 |
| 10 | Wire synthesis page | 9 |
| 11 | End-to-end test | All |

### Parallel opportunities
- Tasks 1, 3, 4 can all run in parallel (no dependencies)
- Tasks 5, 6 can run in parallel after 1
- Task 2 can start as soon as 1 is done
