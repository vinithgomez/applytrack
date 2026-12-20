import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { callbackErrorCode, type LoginErrorCode } from "@/lib/auth-config";
import { safeNextPath } from "@/lib/safe-redirect";
import { createClient } from "@/lib/supabase/server";

/** Finishes Google sign-in (PKCE code) and Supabase email links (code or token_hash), then starts a session. */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const next = safeNextPath(searchParams.get("next"));
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const providerError = searchParams.get("error");

  const toLogin = (error: LoginErrorCode) =>
    NextResponse.redirect(`${origin}/login?${new URLSearchParams({ error, next })}`);

  if (providerError) return toLogin(callbackErrorCode(providerError, searchParams.get("error_code")));

  const supabase = await createClient();

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${next}`);
    console.error("auth callback", error.code);
    return toLogin("signin_failed");
  }
  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    if (!error) return NextResponse.redirect(`${origin}${next}`);
  }

  return toLogin("link_invalid");
}
