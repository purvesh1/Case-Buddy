import { getAuthUser } from "@/lib/supabase/auth";
import { getCurrentUser } from "@/db/queries/users";
import { getAllUserFeedbacks } from "@/db/queries/feedback";
import { getCases } from "@/db/queries/cases";
import { DashboardClient } from "./dashboard-client";

export default async function DashboardPage() {
  const authUser = await getAuthUser();
  if (!authUser) return null;

  const [user, allFeedbacks, { cases: allCases }] = await Promise.all([
    getCurrentUser(),
    getAllUserFeedbacks(),
    getCases({ pageSize: 100 }),
  ]);

  if (!user) return null;

  const userName = user.name.split(" ")[0] ?? "there";

  // Compute stats
  const sessionsCompleted = allFeedbacks.length;
  const avgScore = allFeedbacks.length
    ? Math.round(allFeedbacks.reduce((sum, f) => sum + f.overallScore, 0) / allFeedbacks.length)
    : 0;

  const caseAttempts = new Set(allFeedbacks.map((f) => f.caseId));
  const completedCases = allCases.filter((c) => caseAttempts.has(c.id));
  const totalTime = completedCases.reduce(
    (sum, c) => sum + c.estimatedMinutes * allFeedbacks.filter((f) => f.caseId === c.id).length,
    0
  );

  // Dimension averages
  const dimensionMap = new Map<string, number[]>();
  for (const fb of allFeedbacks) {
    for (const dim of fb.dimensions) {
      const scores = dimensionMap.get(dim.name) ?? [];
      scores.push(dim.score);
      dimensionMap.set(dim.name, scores);
    }
  }
  const dimensionAverages = Array.from(dimensionMap.entries()).map(([name, scores]) => ({
    name,
    avg: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
  }));

  // Improvement: compare recent half vs older half
  let improvement: number | null = null;
  if (allFeedbacks.length >= 4) {
    const mid = Math.floor(allFeedbacks.length / 2);
    const recentAvg = Math.round(
      allFeedbacks.slice(0, mid).reduce((s, f) => s + f.overallScore, 0) / mid
    );
    const olderAvg = Math.round(
      allFeedbacks.slice(mid).reduce((s, f) => s + f.overallScore, 0) / (allFeedbacks.length - mid)
    );
    improvement = recentAvg - olderAvg;
  }

  // Recent feedbacks with case data
  const recentWithCases = allFeedbacks.slice(0, 4).map((fb) => ({
    feedback: fb,
    caseData: allCases.find((c) => c.id === fb.caseId) ?? null,
  }));

  return (
    <DashboardClient
      userName={userName}
      avgScore={avgScore}
      sessionsCompleted={sessionsCompleted}
      uniqueCases={completedCases.length}
      totalTime={totalTime}
      improvement={improvement}
      dimensionAverages={dimensionAverages}
      recentWithCases={recentWithCases}
    />
  );
}
