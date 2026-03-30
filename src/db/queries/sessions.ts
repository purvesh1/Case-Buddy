import { createClient } from "@/lib/supabase/server";
import { getAuthUser } from "@/lib/supabase/auth";
import type { Session, TranscriptEntry } from "@/types";

export async function getRecentSessions(
  limit: number = 5
): Promise<Session[]> {
  const authUser = await getAuthUser();
  if (!authUser) return [];

  const supabase = await createClient();
  const { data: rows } = await supabase
    .from("sessions")
    .select("*")
    .eq("user_id", authUser.id)
    .order("started_at", { ascending: false })
    .limit(limit);

  if (!rows) return [];

  return Promise.all(rows.map((s) => mapSessionWithTranscript(supabase, s)));
}

export async function getSessionById(
  sessionId: string
): Promise<Session | null> {
  const authUser = await getAuthUser();
  if (!authUser) return null;

  const supabase = await createClient();
  const { data: session } = await supabase
    .from("sessions")
    .select("*")
    .eq("id", sessionId)
    .eq("user_id", authUser.id)
    .single();

  if (!session) return null;

  return mapSessionWithTranscript(supabase, session);
}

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

async function mapSessionWithTranscript(
  supabase: Awaited<ReturnType<typeof createClient>>,
  session: Record<string, unknown>
): Promise<Session> {
  const { data: entries } = await supabase
    .from("transcript_entries")
    .select("*")
    .eq("session_id", session.id)
    .order("timestamp_offset", { ascending: true });

  const transcript: TranscriptEntry[] = (entries ?? []).map((e) => ({
    id: e.id as string,
    role: e.role as "interviewer" | "candidate",
    content: e.content as string,
    timestamp: e.timestamp_offset as number,
    annotation: e.annotation as TranscriptEntry["annotation"] | undefined,
  }));

  return {
    id: session.id as string,
    caseId: session.case_id as string,
    userId: session.user_id as string,
    status: session.status as Session["status"],
    startedAt: session.started_at as string,
    completedAt: (session.completed_at as string | null) ?? undefined,
    durationSeconds: session.duration_seconds as number,
    transcript,
  };
}
