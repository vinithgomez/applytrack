import { describe, expect, it } from "vitest";
import { callbackErrorCode, callbackUrl, isEmailAuthEnabled, loginErrorMessage } from "@/lib/auth-config";
import { safeNextPath } from "@/lib/safe-redirect";

describe("isEmailAuthEnabled", () => {
  it("is on only for exactly true", () => {
    expect(isEmailAuthEnabled("true")).toBe(true);
    for (const value of [undefined, "", "false", "1", "TRUE", "yes"]) expect(isEmailAuthEnabled(value)).toBe(false);
  });
});

describe("safeNextPath", () => {
  it("keeps same-site paths", () => {
    expect(safeNextPath("/board")).toBe("/board");
    expect(safeNextPath("/applications?status=oa&view=archived")).toBe("/applications?status=oa&view=archived");
  });

  it("falls back for anything that could leave the site", () => {
    const unsafe = [null, undefined, "", "board", "https://evil.com", "//evil.com", "/\\evil.com", "/\t/evil.com", "/\n/evil.com"];
    for (const next of unsafe) expect(safeNextPath(next)).toBe("/dashboard");
  });
});

describe("callbackUrl", () => {
  it("round-trips a next path that has its own query", () => {
    const url = new URL(callbackUrl("https://example.test", "/applications?status=oa&view=archived"));
    expect(url.pathname).toBe("/auth/callback");
    expect([...url.searchParams.keys()]).toEqual(["next"]);
    expect(url.searchParams.get("next")).toBe("/applications?status=oa&view=archived");
  });
});

describe("login errors", () => {
  it("tells a cancelled Google sign-in from an expired email link", () => {
    expect(callbackErrorCode("access_denied", null)).toBe("google_cancelled");
    expect(callbackErrorCode("access_denied", "otp_expired")).toBe("link_invalid");
    expect(callbackErrorCode("access_denied", "signup_disabled")).toBe("signin_failed");
    expect(callbackErrorCode("server_error", "unexpected_failure")).toBe("signin_failed");
  });

  it("shows only known messages", () => {
    expect(loginErrorMessage("google_cancelled")).toMatch(/cancelled/);
    for (const code of [undefined, "<b>hi</b>", "toString"]) expect(loginErrorMessage(code)).toBeUndefined();
  });
});
