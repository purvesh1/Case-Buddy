import { createClient } from "@/lib/supabase/server";
import { getAuthUser } from "@/lib/supabase/auth";
import type { User } from "@/types";

export async function getCurrentUser(): Promise<User | null> {
  const authUser = await getAuthUser();
  if (!authUser) return null;

  const supabase = await createClient();

  const [profileResult, countResult] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", authUser.id).single(),
    supabase
      .from("feedback")
      .select("*", { count: "exact", head: true })
      .eq("user_id", authUser.id),
  ]);

  const profile = profileResult.data;
  if (!profile) return null;

  return {
    id: profile.id,
    email: authUser.email ?? "",
    name: profile.display_name,
    avatarUrl: profile.avatar_url ?? undefined,
    plan: profile.plan as "free" | "pro",
    sessionsCompleted: countResult.count ?? 0,
  };
}

