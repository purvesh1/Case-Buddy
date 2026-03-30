from __future__ import annotations

import json
import logging
import os

from dotenv import load_dotenv

from livekit import agents, rtc
from livekit.agents import AgentServer, AgentSession, Agent, room_io
from livekit.plugins import google, noise_cancellation, silero
from google.genai import types as genai_types

load_dotenv(".env.local")

# Quiet noisy HTTP/2 debug logs from Supabase client
logging.getLogger("hpack").setLevel(logging.WARNING)
logging.getLogger("httpcore").setLevel(logging.WARNING)
logging.getLogger("httpx").setLevel(logging.WARNING)

logger = logging.getLogger("case-buddy-agent")


class CaseInterviewer(Agent):
    def __init__(self, case_instructions: str = "") -> None:
        default_instructions = """You are a senior case interviewer at a top-tier management consulting firm.
You are conducting a live case interview with a candidate.

RULES:
- Speak and transcribe ONLY in English, regardless of the candidate's accent or locale.
- Speak naturally and conversationally, as a real interviewer would.
- Present the case scenario clearly, then let the candidate drive the structure.
- Ask probing follow-up questions when the candidate's reasoning is shallow.
- Provide data and exhibits when the candidate asks good questions.
- Gently redirect if the candidate goes off track.
- Keep responses concise — this is a conversation, not a lecture.
- Do NOT use markdown, bullet points, or any formatting in your speech.
- Do NOT break character. You are the interviewer, not an AI assistant."""

        instructions = (
            f"{default_instructions}\n\nCASE CONTEXT:\n{case_instructions}"
            if case_instructions
            else default_instructions
        )
        super().__init__(instructions=instructions)


server = AgentServer()


@server.rtc_session(agent_name="case-buddy")
async def case_interview(ctx: agents.JobContext):
    # Read case context from job metadata (set by dispatch request in token API route)
    job_metadata = ctx.job.metadata or ""

    # Parse case instructions from metadata JSON
    case_instructions = ""
    session_id = ""
    if job_metadata:
        try:
            metadata = json.loads(job_metadata)
            case_instructions = metadata.get("caseInstructions", "")
            session_id = metadata.get("sessionId", "")
            case_title = metadata.get("caseTitle", "")
            if case_title and not case_instructions:
                case_instructions = f"Case: {case_title}"
        except json.JSONDecodeError:
            logger.warning("Failed to parse job metadata as JSON, using raw string")
            case_instructions = job_metadata

    session = AgentSession(
        llm=google.realtime.RealtimeModel(
            voice="Puck",
            input_audio_transcription=genai_types.AudioTranscriptionConfig(),
            output_audio_transcription=genai_types.AudioTranscriptionConfig(),
        ),
        vad=silero.VAD.load(),
    )

    # Save transcript to Supabase when session closes
    # .on() requires a sync callback — spawn the async task inside it
    @session.on("close")
    def on_session_close():
        if not session_id:
            logger.warning("No sessionId in room metadata, skipping transcript save")
            return

        import asyncio
        asyncio.create_task(_save_transcript(session_id, session))

    await session.start(
        room=ctx.room,
        agent=CaseInterviewer(case_instructions=case_instructions),
        room_options=room_io.RoomOptions(
            audio_input=room_io.AudioInputOptions(
                noise_cancellation=noise_cancellation.BVC(),
            ),
        ),
    )

    await session.generate_reply(
        instructions="Introduce yourself briefly and present the case scenario. Ask the candidate how they'd like to approach it."
    )


async def _save_transcript(session_id: str, session: AgentSession) -> None:
    """Save the session transcript to Supabase transcript_entries table."""
    try:
        from supabase import create_client

        supabase_url = os.environ.get("SUPABASE_URL")
        supabase_key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")

        if not supabase_url or not supabase_key:
            logger.error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY")
            return

        client = create_client(supabase_url, supabase_key)

        rows = []
        for item in session.history.items:
            if item.type != "message":
                continue

            # Map agent role to interviewer, user role to candidate
            if item.role == "assistant":
                role = "interviewer"
            elif item.role == "user":
                role = "candidate"
            else:
                continue

            content = item.text_content
            if not content:
                continue

            rows.append(
                {
                    "session_id": session_id,
                    "role": role,
                    "content": content,
                    "timestamp_offset": len(rows),  # Sequential ordering
                }
            )

        if rows:
            client.table("transcript_entries").insert(rows).execute()
            logger.info(f"Saved {len(rows)} transcript entries for session {session_id}")
        else:
            logger.warning(f"No transcript entries to save for session {session_id}")

    except Exception:
        logger.exception(f"Failed to save transcript for session {session_id}")


if __name__ == "__main__":
    agents.cli.run_app(server)
