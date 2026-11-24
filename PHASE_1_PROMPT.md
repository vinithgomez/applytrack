Read CLAUDE.md fully before doing anything. It is the source of truth for this project.

We're building Phase 1 (MVP) of ApplyTrack, exactly as described in CLAUDE.md sections 6–9. Work through the Phase 1 checklist in order.

How to work:
1. First, show me a short plan for Phase 1 (steps + files you'll create) and wait for my OK.
2. Scaffold the Next.js app in this folder. If create-next-app refuses because the folder isn't empty (CLAUDE.md is here), scaffold into a temporary subfolder and move everything up, keeping CLAUDE.md untouched.
3. Before the Supabase step, stop and tell me exactly what to do in the Supabase dashboard (create project, where to find the URL and anon key, auth settings). Then ask me for the values and write them into .env.local yourself. Never invent keys.
4. Link the Supabase CLI to my project and apply the migration with `npx supabase db push`, then regenerate src/types/database.ts.
5. Build one checklist item at a time. After each item: run `npm run lint && npm run typecheck && npm run build`, fix any errors, tick the checkbox in CLAUDE.md, and make a git commit.
6. Use shadcn/ui components and keep the UI clean, modern and mobile-friendly. Status colors come from lib/constants.ts.
7. Do not build anything from Phase 2 or 3.

When Phase 1 is done:
- Run the Vitest and Playwright tests and fix failures.
- Write a README.md with: project description, features, tech stack, screenshots placeholder, and "How to Run Locally".
- Give me a summary of what was built and a short manual test checklist I can follow in the browser.
