import { createClient } from "@/lib/supabase/server";
import { getAuthUser } from "@/lib/supabase/auth";
import type { Feedback, FeedbackDimension } from "@/types";

function mapFeedback(row: Record<string, unknown>): Feedback {
  return {
    id: row.id as string,
    sessionId: row.session_id as string,
    caseId: row.case_id as string,
    attemptNumber: row.attempt_number as number,
    attemptDate: row.attempt_date as string,
    overallScore: row.overall_score as number,
    dimensions: row.dimensions as FeedbackDimension[],
    executiveSummary: row.executive_summary as string,
    strengths: row.strengths as string[],
    improvements: row.improvements as string[],
    nextSteps: row.next_steps as string[],
  };
}

export async function getFeedbacksForCase(
  caseId: string
): Promise<Feedback[]> {
  const authUser = await getAuthUser();
  if (!authUser) return [];

  const supabase = await createClient();
  const { data: rows } = await supabase
    .from("feedback")
    .select("*")
    .eq("case_id", caseId)
    .eq("user_id", authUser.id)
    .order("attempt_number", { ascending: false });

  return (rows ?? []).map(mapFeedback);
}

export async function getAllUserFeedbacks(): Promise<Feedback[]> {
  const authUser = await getAuthUser();
  if (!authUser) return [];

  const supabase = await createClient();
  const { data: rows } = await supabase
    .from("feedback")
    .select("*")
    .eq("user_id", authUser.id)
    .order("attempt_date", { ascending: false });

  return (rows ?? []).map(mapFeedback);
}

export async function getFeedbackBySessionId(
  sessionId: string
): Promise<Feedback | null> {
  const authUser = await getAuthUser();
  if (!authUser) return null;

  const supabase = await createClient();
  const { data: row } = await supabase
    .from("feedback")
    .select("*")
    .eq("session_id", sessionId)
    .eq("user_id", authUser.id)
    .single();

  if (!row) return null;
  return mapFeedback(row);
}
