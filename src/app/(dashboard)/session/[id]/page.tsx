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
