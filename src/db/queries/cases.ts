import { createClient } from "@/lib/supabase/server";
import { getAuthUser } from "@/lib/supabase/auth";
import type { Case, CaseType, CaseDifficulty, Company } from "@/types";

interface CaseFilters {
  search?: string;
  companies?: Company[];
  types?: CaseType[];
  difficulties?: CaseDifficulty[];
  page?: number;
  pageSize?: number;
}

export async function getCases(
  filters: CaseFilters = {}
): Promise<{ cases: Case[]; total: number }> {
  const { search, companies, types, difficulties, page = 1, pageSize = 12 } = filters;

  // Auth + client created in parallel via cached getAuthUser
  const [authUser, supabase] = await Promise.all([
    getAuthUser(),
    createClient(),
  ]);

  let query = supabase.from("cases").select("*", { count: "exact" });

  if (companies?.length) query = query.in("company", companies);
  if (types?.length) query = query.in("type", types);
  if (difficulties?.length) query = query.in("difficulty", difficulties);
  if (search) {
    // Escape PostgREST special characters to prevent filter injection
    const sanitized = search.replace(/[%_\\,().]/g, (c) => `\\${c}`);
    query = query.or(
      `title.ilike.%${sanitized}%,description.ilike.%${sanitized}%,company.ilike.%${sanitized}%,industry.ilike.%${sanitized}%`
    );
  }

  query = query
    .order("title")
    .range((page - 1) * pageSize, page * pageSize - 1);

  const { data: caseRows, count } = await query;

  if (!caseRows) return { cases: [], total: 0 };

  // Get attempt counts for current user
  let attemptMap = new Map<string, { count: number; lastDate: string | null }>();

  if (authUser) {
    const caseIds = caseRows.map((c) => c.id);
    if (caseIds.length > 0) {
      const { data: sessionData } = await supabase
        .from("sessions")
        .select("case_id, started_at")
        .eq("user_id", authUser.id)
        .in("case_id", caseIds);

      for (const s of sessionData ?? []) {
        const existing = attemptMap.get(s.case_id);
        if (existing) {
          existing.count++;
          if (!existing.lastDate || s.started_at > existing.lastDate) {
            existing.lastDate = s.started_at;
          }
        } else {
          attemptMap.set(s.case_id, { count: 1, lastDate: s.started_at });
        }
      }
    }
  }

  const cases: Case[] = caseRows.map((c) => {
    const attempts = attemptMap.get(c.id);
    return {
      id: c.id,
      title: c.title,
      company: c.company as Company,
      type: c.type as CaseType,
      difficulty: c.difficulty as CaseDifficulty,
      industry: c.industry,
      estimatedMinutes: c.estimated_minutes,
      description: c.description,
      exhibitCount: c.exhibit_count,
      attempts: attempts?.count ?? 0,
      lastAttemptDate: attempts?.lastDate
        ? new Date(attempts.lastDate).toISOString().split("T")[0]
        : undefined,
      aiInstructions: c.ai_instructions ?? undefined,
    };
  });

  return { cases, total: count ?? 0 };
}

export interface CaseFilterOptions {
  companies: string[];
  types: string[];
  difficulties: string[];
}

export async function getCaseFilterOptions(): Promise<CaseFilterOptions> {
  const supabase = await createClient();

  const { data: rows } = await supabase
    .from("cases")
    .select("company, type, difficulty");

  if (!rows) return { companies: [], types: [], difficulties: [] };

  const companies = [...new Set(rows.map((r) => r.company))].sort();
  const types = [...new Set(rows.map((r) => r.type))].sort();
  const difficulties = [...new Set(rows.map((r) => r.difficulty))];

  // Sort difficulties by logical order rather than alphabetical
  const diffOrder = ["beginner", "intermediate", "advanced"];
  difficulties.sort((a, b) => diffOrder.indexOf(a) - diffOrder.indexOf(b));

  return { companies, types, difficulties };
}

export async function getCaseById(caseId: string): Promise<Case | null> {
  const [authUser, supabase] = await Promise.all([
    getAuthUser(),
    createClient(),
  ]);

  const { data: c } = await supabase
    .from("cases")
    .select("*")
    .eq("id", caseId)
    .single();

  if (!c) return null;

  let attempts = 0;
  let lastAttemptDate: string | undefined;

  if (authUser) {
    const { data: sessionData } = await supabase
      .from("sessions")
      .select("started_at")
      .eq("user_id", authUser.id)
      .eq("case_id", c.id);

    attempts = sessionData?.length ?? 0;
    if (sessionData?.length) {
      const latest = sessionData.reduce((a, b) =>
        a.started_at > b.started_at ? a : b
      );
      lastAttemptDate = new Date(latest.started_at).toISOString().split("T")[0];
    }
  }

  return {
    id: c.id,
    title: c.title,
    company: c.company as Company,
    type: c.type as CaseType,
    difficulty: c.difficulty as CaseDifficulty,
    industry: c.industry,
    estimatedMinutes: c.estimated_minutes,
    description: c.description,
    exhibitCount: c.exhibit_count,
    attempts,
    lastAttemptDate,
    aiInstructions: c.ai_instructions ?? undefined,
  };
}
