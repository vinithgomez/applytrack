/** Email/password auth is on only when the flag is exactly "true", so a missing value means Google-only. */
export function isEmailAuthEnabled(value: string | undefined): boolean {
  return value?.trim() === "true";
}

// Must be referenced statically so Next.js inlines it at build time (changing it needs a redeploy).
export const EMAIL_AUTH_ENABLED = isEmailAuthEnabled(process.env.NEXT_PUBLIC_EMAIL_AUTH_ENABLED);

/** Messages for /login?error=<code>. Only these fixed codes are ever shown. */
export const LOGIN_ERRORS = {
  link_invalid: "That sign-in link is invalid or has expired. Please log in again.",
  google_cancelled: "Google sign-in was cancelled. Try again when you're ready.",
  signin_failed: "We couldn't sign you in. Please try again.",
} as const;

export type LoginErrorCode = keyof typeof LOGIN_ERRORS;

export function loginErrorMessage(code: unknown): string | undefined {
  return typeof code === "string" && Object.hasOwn(LOGIN_ERRORS, code)
    ? LOGIN_ERRORS[code as LoginErrorCode]
    : undefined;
}

/** Maps the `error` / `error_code` that Supabase adds to the callback URL to one of our codes. */
export function callbackErrorCode(error: string | null, errorCode: string | null): LoginErrorCode {
  if (errorCode === "otp_expired") return "link_invalid"; // expired email link; also sent as access_denied
  if (errorCode === "signup_disabled") return "signin_failed";
  return error === "access_denied" ? "google_cancelled" : "signin_failed";
}

/** The callback URL a sign-in provider returns to, carrying the page to open afterwards. */
export function callbackUrl(origin: string, next: string): string {
  return `${origin}/auth/callback?next=${encodeURIComponent(next)}`;
}
