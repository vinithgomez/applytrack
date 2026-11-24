import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type CurrentUser = { id: string; email: string; fullName: string | null };

/**
 * Returns the signed-in user (verified with the Supabase Auth server) or redirects to /login.
 * Cached per request so layouts and pages can both call it.
 */
export const requireUser = cache(async (): Promise<CurrentUser> => {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) redirect("/login");

  const meta = data.user.user_metadata as { full_name?: unknown };
  return {
    id: data.user.id,
    email: data.user.email ?? "",
    fullName: typeof meta.full_name === "string" ? meta.full_name : null,
  };
});
