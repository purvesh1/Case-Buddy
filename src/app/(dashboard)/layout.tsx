import { redirect } from "next/navigation";
import { Header } from "@/components/layout/header";
import { getAuthUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Single auth call (cached for the entire request)
  const authUser = await getAuthUser();
  if (!authUser) redirect("/login");

  // Just the profile — no feedback count, no joins
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, avatar_url, plan")
    .eq("id", authUser.id)
    .single();

  const user = profile
    ? {
        id: authUser.id,
        email: authUser.email ?? "",
        name: profile.display_name,
        avatarUrl: profile.avatar_url ?? undefined,
        plan: profile.plan as "free" | "pro",
        sessionsCompleted: 0, // header doesn't need this
      }
    : null;

  if (!user) redirect("/login");

  return (
    <div className="flex min-h-screen flex-col">
      <Header user={user} />
      <main id="main-content" className="flex-1">{children}</main>
    </div>
  );
}
