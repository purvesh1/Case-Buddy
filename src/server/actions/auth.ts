"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { headers } from "next/headers";

export async function signUp(formData: FormData) {
  const supabase = await createClient();

  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const inviteCode = formData.get("inviteCode") as string | null;

  // Validate invite code if required
  if (process.env.NEXT_PUBLIC_REQUIRE_INVITE_CODE === "true" && inviteCode) {
    const { validateInviteCode, redeemInviteCode } = await import(
      "@/db/queries/invites"
    );
    const validation = await validateInviteCode(inviteCode);
    if (!validation.valid) {
      return { error: validation.error ?? "Invalid invite code" };
    }

    const { error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          plan_override: validation.planOverride ?? undefined,
        },
      },
    });

    if (signUpError) {
      return { error: signUpError.message };
    }

    await redeemInviteCode(inviteCode);
  } else if (
    process.env.NEXT_PUBLIC_REQUIRE_INVITE_CODE === "true" &&
    !inviteCode
  ) {
    return { error: "An invite code is required to sign up" };
  } else {
    const { error: signUpError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (signUpError) {
      return { error: signUpError.message };
    }
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function signIn(formData: FormData) {
  const supabase = await createClient();

  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}

export async function signInWithOAuth(provider: "google") {
  const supabase = await createClient();
  const origin = (await headers()).get("origin");

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: `${origin}/callback`,
    },
  });

  if (error) {
    return { error: error.message };
  }

  if (data.url) {
    redirect(data.url);
  }
}
