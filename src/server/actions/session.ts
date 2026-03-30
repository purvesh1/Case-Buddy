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
