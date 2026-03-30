import { getFeedbacksForCase } from "@/db/queries/feedback";
import { getCaseById } from "@/db/queries/cases";
import { getSessionById } from "@/db/queries/sessions";
import { FeedbackClient } from "./feedback-client";
import Link from "next/link";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function FeedbackPage({ params }: Props) {
  const { id: caseId } = await params;
  const caseData = await getCaseById(caseId);
  const feedbacks = await getFeedbacksForCase(caseId);

  if (!caseData) {
    return (
      <div className="mx-auto max-w-[1400px] px-6 lg:px-10 py-10">
        <p className="text-muted-foreground">Case not found.</p>
        <Link
          href="/library"
          className="text-sage hover:underline text-[13px] mt-2 inline-block"
        >
          Back to library
        </Link>
      </div>
    );
  }

  if (feedbacks.length === 0) {
    return (
      <div className="mx-auto max-w-[1400px] px-6 lg:px-10 py-10">
        <p className="text-muted-foreground">
          No feedback available for this case yet.
        </p>
        <Link
          href="/library"
          className="text-sage hover:underline text-[13px] mt-2 inline-block"
        >
          Back to library
        </Link>
      </div>
    );
  }

  // Get session for the latest feedback to show transcript
  const latestSession = feedbacks[0]
    ? await getSessionById(feedbacks[0].sessionId)
    : null;

  return (
    <FeedbackClient
      caseData={caseData}
      feedbacks={feedbacks}
      sessionTranscript={latestSession?.transcript ?? []}
      sessionDurationSeconds={latestSession?.durationSeconds ?? 0}
    />
  );
}
