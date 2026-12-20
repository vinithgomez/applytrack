import { expect, test } from "@playwright/test";

// Google blocks automated sign-ins, so these stop at Supabase's authorize URL. See "Testing Google sign-in" in CLAUDE.md.
for (const { path, next } of [
  { path: "/login", next: "/dashboard" },
  { path: "/signup", next: "/dashboard" },
  { path: "/login?next=%2Fapplications%3Fstatus%3Doa", next: "/applications?status=oa" },
  { path: "/login?next=%2F%2Fevil.com", next: "/dashboard" },
]) {
  test(`Continue with Google from ${path} returns to ${next}`, async ({ page, baseURL }) => {
    await page.route("**/auth/v1/authorize**", (route) => route.fulfill({ contentType: "text/html", body: "stub" }));
    await page.goto(path);
    await page.getByRole("button", { name: "Continue with Google" }).click();
    await page.waitForURL("**/auth/v1/authorize**");

    const params = new URL(page.url()).searchParams;
    expect(params.get("provider")).toBe("google");
    expect(params.get("code_challenge")).toBeTruthy();
    const redirectTo = new URL(params.get("redirect_to") ?? "");
    expect(redirectTo.origin).toBe(baseURL);
    expect(redirectTo.pathname).toBe("/auth/callback");
    expect(redirectTo.searchParams.get("next")).toBe(next);
  });
}

test("cancelling at Google shows a clear message", async ({ page }) => {
  await page.goto("/auth/callback?next=%2Fboard&error=access_denied");
  await expect(page).toHaveURL(/\/login\?/);
  await expect(page.getByText("Google sign-in was cancelled")).toBeVisible();
  expect(new URL(page.url()).searchParams.get("next")).toBe("/board");
});
