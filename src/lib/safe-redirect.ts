/** Only allow same-site relative paths as post-login redirect targets. */
export function safeNextPath(next: string | null | undefined, fallback = "/dashboard"): string {
  // Browsers drop tabs/newlines and treat "\" as "/", so "/<tab>/evil.com" would leave the site.
  if (!next || !next.startsWith("/") || /^\/[/\\]|[\u0000-\u001f]/.test(next)) {
    return fallback;
  }
  return next;
}
