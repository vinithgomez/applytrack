import { expect, test, type Page } from "@playwright/test";

/** Unique Gmail plus-address from E2E_EMAIL_BASE (see CLAUDE.md), e.g. name+e2e-1734500000000@gmail.com. */
function uniqueEmail() {
  const base = process.env.E2E_EMAIL_BASE;
  if (!base || !base.includes("@")) throw new Error("Set E2E_EMAIL_BASE=yourname@gmail.com in .env.local");
  const [user, domain] = base.trim().split("@");
  return `${user}+e2e-${Date.now()}@${domain}`;
}

const column = (page: Page, label: string) =>
  page.locator("section", { has: page.getByRole("heading", { name: label, exact: true }) });

test("sign up, add an application and move it on the board", async ({ page }) => {
  const company = `E2E Corp ${Date.now()}`;

  await test.step("sign up", async () => {
    await page.goto("/");
    await page.getByRole("link", { name: "Sign up free" }).click();
    await page.getByLabel("Full name").fill("E2E Student");
    await page.getByLabel("Email").fill(uniqueEmail());
    await page.getByLabel("Password", { exact: true }).fill(`Pw-${crypto.randomUUID()}`);
    await page.getByRole("button", { name: "Create account" }).click();
    await page.waitForURL("**/dashboard");
    await expect(page.getByRole("heading", { name: "Hi E2E" })).toBeVisible();
    await expect(page.getByText("Track your first application")).toBeVisible();
  });

  await test.step("add an application", async () => {
    await page.getByRole("link", { name: "Add application" }).first().click();
    await page.waitForURL("**/applications/new");
    await page.getByLabel("Company *").fill(company);
    await page.getByLabel("Role *").fill("SDE Intern");
    await page.getByRole("combobox", { name: "Job type *" }).click();
    await page.getByRole("option", { name: "Internship", exact: true }).click();
    await page.getByRole("button", { name: "Save application" }).click();
    await page.waitForURL(/\/applications\/[0-9a-f-]{36}$/);
    await expect(page.getByRole("heading", { name: company })).toBeVisible();
    await expect(page.getByRole("combobox", { name: "Change status" })).toHaveText(/Applied/);
    await expect(page.getByText("Added as Applied")).toBeVisible();
  });

  await test.step("drag it from Applied to Interview on the board", async () => {
    await page.goto("/board");
    const card = column(page, "Applied").locator("li", { has: page.getByRole("link", { name: company }) });
    await expect(card).toBeVisible();

    // Keyboard drag: Space picks up, → moves one column per press (Applied → OA → Interview), Space drops.
    // Each step waits for the screen-reader announcement, so keys are not sent before the sensor is ready.
    const live = page.locator("[aria-live]").filter({ hasText: company });
    await card.focus();
    await page.keyboard.press("Space");
    await expect(live).toContainText(`${company} is over Applied`);
    await page.keyboard.press("ArrowRight");
    await expect(live).toContainText("is over OA / Online Test");
    await page.keyboard.press("ArrowRight");
    await expect(live).toContainText("is over Interview");
    await page.keyboard.press("Space");
    await expect(live).toContainText(`${company} moved to Interview`);

    await expect(column(page, "Interview").getByRole("link", { name: company })).toBeVisible();
    await expect(column(page, "Applied").getByRole("link", { name: company })).toHaveCount(0);
  });

  await test.step("the move is saved", async () => {
    await expect(async () => {
      await page.reload();
      await expect(column(page, "Interview").getByRole("link", { name: company })).toBeVisible({ timeout: 2_000 });
    }).toPass({ timeout: 15_000 });

    await column(page, "Interview").getByRole("link", { name: company }).click();
    await expect(page.getByText(/Applied\s*→\s*Interview/)).toBeVisible();
  });
});
