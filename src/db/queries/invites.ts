import { createClient } from "@/lib/supabase/server";

interface InviteValidation {
  valid: boolean;
  planOverride?: string | null;
  error?: string;
}

export async function validateInviteCode(
  code: string
): Promise<InviteValidation> {
  const supabase = await createClient();

  const { data: invite } = await supabase
    .from("invite_codes")
    .select("*")
    .eq("code", code)
    .single();

  if (!invite) {
    return { valid: false, error: "Invite code not found" };
  }

  if (invite.expires_at && new Date(invite.expires_at) < new Date()) {
    return { valid: false, error: "Invite code has expired" };
  }

  if (invite.current_uses >= invite.max_uses) {
    return { valid: false, error: "Invite code has been fully redeemed" };
  }

  return { valid: true, planOverride: invite.plan_override };
}

export async function redeemInviteCode(code: string): Promise<boolean> {
  const supabase = await createClient();

  // Atomic increment — prevents race condition where two concurrent sign-ups
  // both read the same current_uses and both succeed past max_uses
  const { data } = await supabase.rpc("redeem_invite_code", { code_text: code });

  return !!data;
}
