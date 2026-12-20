import { existsSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

// E2E_EMAIL_BASE (and Supabase keys for the dev server) live in .env.local.
if (existsSync(".env.local")) process.loadEnvFile(".env.local");

const PORT = 3000;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  retries: process.env.CI ? 2 : 0,
  timeout: 60_000,
  reporter: "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npm run dev",
    url: `http://localhost:${PORT}`,
    // The core flow signs up with email/password.
    env: { NEXT_PUBLIC_EMAIL_AUTH_ENABLED: "true" },
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
