import { cache } from "react";
import { createClient } from "./server";

/**
 * Cached per-request. Layout and page can both call this
 * without triggering duplicate Supabase auth requests.
 */
export const getAuthUser = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
});
