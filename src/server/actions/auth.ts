"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { fail, ok, type ActionResult } from "@/lib/action-result";
import { callbackUrl, EMAIL_AUTH_ENABLED } from "@/lib/auth-config";
import { safeNextPath } from "@/lib/safe-redirect";
import { createClient } from "@/lib/supabase/server";
import { loginSchema, signupSchema } from "@/lib/validations/auth";

const EMAIL_AUTH_OFF = "Email sign-in is turned off. Please continue with Google.";

async function siteOrigin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "http";
  return host ? `${proto}://${host}` : "http://localhost:3000";
}

/** Form action: sends the browser to Google, which returns through /auth/callback. */
export async function signInWithGoogle(formData: FormData): Promise<never> {
  const rawNext = formData.get("next");
  const next = safeNextPath(typeof rawNext === "string" ? rawNext : null);

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: callbackUrl(await siteOrigin(), next),
      // Always show the account chooser: shared college computers are common.
      queryParams: { prompt: "select_account" },
    },
  });
  if (error || !data.url) {
    console.error("signInWithGoogle", error);
    redirect(`/login?${new URLSearchParams({ error: "signin_failed", next })}`);
  }
  redirect(data.url);
}

export async function signIn(input: unknown): Promise<ActionResult> {
  if (!EMAIL_AUTH_ENABLED) return fail(EMAIL_AUTH_OFF);
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) return fail("Please check your email and password.");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    if (error.code === "email_not_confirmed") return fail("Please confirm your email first — check your inbox.");
    return fail("Incorrect email or password.");
  }
  return ok(undefined);
}

export async function signUp(input: unknown): Promise<ActionResult<{ needsConfirmation: boolean }>> {
  if (!EMAIL_AUTH_ENABLED) return fail(EMAIL_AUTH_OFF);
  const parsed = signupSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Invalid sign-up details.");

  const { email, password, fullName } = parsed.data;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName },
      emailRedirectTo: callbackUrl(await siteOrigin(), "/dashboard"),
    },
  });

  if (error) {
    if (error.code === "user_already_exists") return fail("An account with this email already exists. Try logging in.");
    if (error.code === "weak_password") return fail("That password is too weak. Try a longer one.");
    if (error.code === "over_email_send_rate_limit") return fail("Too many sign-up attempts. Please wait a minute and try again.");
    return fail(error.message);
  }

  // With email confirmation ON, Supabase returns no session until the link is clicked.
  return ok({ needsConfirmation: !data.session });
}

export async function signOut(): Promise<never> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
