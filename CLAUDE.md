# CLAUDE.md — ApplyTrack

> Working name: **ApplyTrack** (rename anytime).
> A job & internship application tracker built as a real multi-user product for students.
> **Production:** <https://applytrack-pearl.vercel.app> (Vercel; pushes to `main` deploy automatically).
> This file is the single source of truth for the project. **Keep it updated** (see "Maintaining this file").

---

## 1. Product overview

Students apply to dozens of jobs/internships across LinkedIn, Naukri, Internshala, company career sites (Amazon, IBM, …) and campus drives, then lose track. ApplyTrack stores every application in one place: company, role, links, status, dates, compensation, experience requirement, skills, and the exact resume version used.

**Target users:** college students and freshers (India-first: LPA/CTC, stipends, PPOs, campus drives, CGPA cutoffs).

**Core principles**
- Fast data entry — adding an application should take < 30 seconds.
- Private by default — a user can only ever see their own data (enforced in the database via RLS, not just the UI).
- Mobile-friendly — students check status on their phones.

---

## 2. Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js (latest stable, App Router) + TypeScript (strict) |
| Styling/UI | Tailwind CSS + shadcn/ui, lucide-react icons, sonner toasts |
| Forms | react-hook-form + zod |
| Tables | TanStack Table |
| Kanban | dnd-kit |
| Dates | date-fns |
| Backend | Supabase — Postgres, Auth, Storage (via `@supabase/ssr`) |
| Migrations | Supabase CLI (`supabase/migrations/*.sql`) |
| Charts (Phase 2) | Recharts |
| AI (Phase 2) | Gemini or Claude API, server-side only, structured JSON output |
| Testing | Vitest (utils/validation), Playwright (critical flows) |
| Deploy | Vercel + hosted Supabase |
| Package manager | npm |

Follow the **current official Supabase SSR guide for Next.js** for client setup and route protection (use whichever file convention the installed Next.js version expects — `middleware.ts` or `proxy.ts`).

**Installed versions / framework notes**
- Next.js 16.4 (React 19.3, Tailwind v4 via `@tailwindcss/turbopack`). Next 16 uses **`src/proxy.ts`** (Middleware was renamed Proxy).
- Version-matched Next.js docs live in `node_modules/next/dist/docs/` — check them before using unfamiliar APIs (see `AGENTS.md`).
- **Cache Components (`cacheComponents`) is intentionally OFF.** Every app page is per-user and reads the Supabase session cookie, so classic dynamic rendering is simpler and avoids Suspense-boundary build errors.
- **Auth:** "Continue with Google" (Supabase OAuth, PKCE) is always shown. The `signInWithGoogle` Server Action starts it and `/auth/callback` finishes it, with `safeNextPath` checking the return path. Email/password exists behind `NEXT_PUBLIC_EMAIL_AUTH_ENABLED` (`lib/auth-config.ts`): `true` locally, `false` in production (Google-only). The flag hides the forms and blocks the `signIn`/`signUp` actions; the real lock is turning off the Email provider in the production Supabase project.
- **Vercel functions run in Singapore (`sin1`)**, set in `vercel.json`, to sit next to the Supabase database (`ap-southeast-1`). If the database moves, change both.
- shadcn/ui: style `radix-nova`, Radix primitives, neutral base color, `next-themes` for light/dark.

---

## 3. Commands

```bash
npm run dev          # start dev server (http://localhost:3000)
npm run build        # production build — must pass before a task is "done"
npm run lint         # ESLint
npm run typecheck    # next typegen && tsc --noEmit (typegen creates the global PageProps/LayoutProps types)
npm run test         # Vitest (tests/**/*.test.ts)
npm run test:e2e     # Playwright (e2e/), starts the dev server automatically

# Two Supabase projects: applytrack-dev (pihksreksougptemdmwk; .env.local, Playwright, CLI link) and
# applytrack (tixasonanvhbhjowgleb; production, used by Vercel). Keep the CLI linked to dev. For production:
#   npx supabase link --project-ref tixasonanvhbhjowgleb  → dry run → push (ask the user first) → link back to dev
# Supabase CLI v3 targets a LOCAL database by default: always pass --remote for the linked project
npx supabase db push --remote --dry-run                # preview pending migrations
npx supabase db push --remote                          # apply migrations to linked project
npx supabase gen types typescript --remote --schema public > src/types/database.ts   # regenerate DB types (run in Git Bash to keep plain UTF-8)
```

Before marking any task complete: `npm run lint && npm run typecheck && npm run build` must pass.

---

## 4. Environment variables

`.env.local` (never committed; keep `.env.example` in sync with placeholder values):

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
# Email/password forms: "true" in local/dev, "false" in production. Anything but "true" = Google-only
NEXT_PUBLIC_EMAIL_AUTH_ENABLED=true
# Phase 2
AI_API_KEY=
# Playwright test users (dev only)
E2E_EMAIL_BASE=
```

- `NEXT_PUBLIC_SUPABASE_ANON_KEY` holds the new **publishable key** (`sb_publishable_…`); the legacy anon key also works.
- `NEXT_PUBLIC_*` values are inlined at build time: changing one in Vercel needs a redeploy.
- The Google client ID and secret live only in the Supabase dashboard, never in this repo, `.env.local` or Vercel.
- Never invent or hard-code keys. If a value is missing, stop and ask the user.
- The Supabase **service-role key must never** be used in client code or committed.

---

## 5. Folder structure

```
src/
  app/
    page.tsx                    # public landing page
    privacy/                    # public privacy policy (required by Google OAuth); update it when the data we store or our providers change
    (auth)/login, signup        # auth pages
    auth/callback               # Supabase auth callback route
    (app)/                      # protected area (requires login)
      dashboard/                # overview: counts per status, recent activity
      applications/             # table view
      applications/new/         # create form
      applications/[id]/        # detail + edit + status history
      board/                    # Kanban view
      resumes/                  # resume library
      resumes/[id]/file/        # route handler → short-lived signed URL (preview / ?download=1)
      settings/                 # profile, account
  components/
    ui/                         # shadcn components (generated — don't hand-edit heavily)
    applications/ (+ table/)  board/  dashboard/  resumes/  landing/  layout/  settings/  auth/  brand/
  lib/
    supabase/ (client.ts, server.ts)
    validations/                # zod schemas (shared by forms + server actions)
    constants.ts                # enum values + display labels + colors
    format.ts                   # money/date/experience formatters
    dashboard.ts                # pure dashboard helpers (counts, reminders, recent)
    auth-config.ts              # email-auth flag, login error codes, callback URL
    safe-redirect.ts            # safeNextPath: same-site redirect targets only
    auth.ts                     # requireUser / getProfile (server-only)
  server/actions/               # Server Actions (all mutations)
  server/queries/               # server-only read helpers
  proxy.ts                      # session refresh + route protection (Next 16 proxy)
  types/database.ts             # generated Supabase types — do not edit by hand
supabase/migrations/            # SQL migrations — never edit an applied migration; add a new one
tests/                          # Vitest (vitest.config.mts): schemas, formatters, dashboard helpers
e2e/                            # Playwright: signup → add application → move on board; Google button/callback (loads .env.local)
```

---

## 6. Data model

All tables: `id uuid primary key default gen_random_uuid()`, `user_id uuid not null references auth.users on delete cascade`, `created_at timestamptz default now()`, `updated_at timestamptz` (trigger-maintained) unless noted.

### Enums (Postgres enums, mirrored in `lib/constants.ts`)

| Enum | Values |
|---|---|
| `application_status` | `saved`, `applied`, `oa`, `interview`, `offer`, `rejected`, `ghosted`, `withdrawn` |
| `job_type` | `internship`, `full_time`, `intern_ppo` (internship with PPO / full-time conversion) |
| `work_mode` | `onsite`, `hybrid`, `remote` |
| `job_source` | `linkedin`, `naukri`, `internshala`, `wellfound`, `indeed`, `company_site`, `campus_drive`, `referral`, `other` |
| `comp_type` | `ctc_annual`, `stipend_monthly`, `unpaid`, `not_disclosed` |

Display labels: `oa` → "OA / Online Test", `intern_ppo` → "Intern + PPO", etc.

### `profiles` (Phase 1)
`id` = `auth.users.id` (PK, no separate user_id), `full_name`, `college`, `graduation_year int`, `created_at`, `updated_at`. Auto-created by trigger on signup; `full_name` comes from the sign-up form or the Google account (`full_name`, then `name`, max 100 chars).

### `resumes` (Phase 1)
`label text not null` (e.g. "SDE v3", "ML-focused"), `file_path text not null` (Storage path), `file_name`, `file_size int`, `is_default bool default false`, `notes text`.
- Storage bucket **`resumes`** — private. Object path: `{user_id}/{resume_id}.pdf`. PDF only, max 5 MB.
- Previews/downloads via short-lived **signed URLs** only.
- Upload flow: Server Action `prepareResumeUpload` validates name/size/type and returns a one-time signed upload URL → the browser uploads straight to Storage (no file bytes pass through Server Actions) → `createResume` checks the object exists and inserts the row. The client also checks the `%PDF-` signature.
- `/resumes/[id]/file` (route handler) redirects to a 60-second signed URL; `?download=1` downloads instead of previewing.
- Only one `is_default = true` per user (partial unique index + trigger that clears the previous default).

### `applications` (Phase 1)
| Column | Type | Notes |
|---|---|---|
| company_name | text not null | |
| role_title | text not null | |
| job_type | job_type not null | |
| status | application_status not null default `applied` | |
| source | job_source | |
| work_mode | work_mode | |
| location | text | |
| job_post_url | text | validated URL |
| application_url | text | portal/application page |
| job_ref_id | text | requisition / job ID shown on the portal |
| applied_on | date | default today when status ≠ `saved` |
| deadline | date | |
| follow_up_on | date | |
| exp_min_years / exp_max_years | numeric(3,1) | Fresher = 0/0; "0–2 yrs" = 0/2; null = not specified |
| comp_type | comp_type default `not_disclosed` | |
| comp_min / comp_max | bigint | **stored in rupees** (₹). UI shows CTC as LPA, stipend as ₹/month |
| ppo_ctc | bigint | rupees, only for `intern_ppo` |
| currency | text default `INR` | |
| skills | text[] default `{}` | normalized: trimmed, lowercase, deduped. GIN index |
| resume_id | uuid → resumes on delete set null | resume used to apply |
| portal_email | text | email used on that portal. **Never store passwords.** |
| referral_name / referral_contact | text | |
| cgpa_cutoff | numeric(4,2) | campus-drive fields |
| backlogs_allowed | int | |
| eligible_branches | text[] | |
| bond_details | text | |
| notes | text | |
| jd_text | text | raw job description (used by Phase 2 AI parser) |
| status_updated_at | timestamptz | |
| archived | bool default false | |

DB behaviour: `user_id` defaults to `auth.uid()`; triggers default `applied_on` to today (IST) when status ≠ `saved` and stamp `status_updated_at`; check constraints enforce http(s) URLs, min ≤ max and CGPA 0–10; RLS only allows linking your own resume.

Indexes: `(user_id, status)`, `(user_id, applied_on desc)`, GIN on `skills`.

### `status_history` (Phase 1)
`application_id → applications on delete cascade`, `from_status`, `to_status`, `changed_at timestamptz default now()`. Written by a DB trigger whenever `applications.status` changes (and on insert). Powers the detail-page timeline and Phase 2 analytics.

### Planned — do NOT create until the phase starts
- **`interview_rounds`** (Phase 2): `application_id`, `round_type` (oa, technical, managerial, hr, group_discussion, other), `round_number`, `scheduled_on`, `mode` (online/onsite), `duration_minutes`, `result` (cleared, rejected, pending, no_response), `went_well text`, `to_improve text`, `self_rating int 1–5`.
- **`round_questions`** (Phase 2): `round_id`, `question text`, `topics text[]` (arrays, strings, dp, graphs, trees, oop, dbms, os, cn, sql, system_design, behavioral, projects, other), `my_answer_notes text`.

---

## 7. Security rules (non-negotiable)

1. **RLS enabled on every table.** Policies for select/insert/update/delete: `user_id = auth.uid()` (for `profiles`: `id = auth.uid()`; for `status_history`: via the parent application's `user_id`).
2. Storage policies on `resumes` bucket: access only where the first path segment = `auth.uid()::text`.
3. Server Actions never accept `user_id` from the client — derive it from the session.
4. Validate every mutation input with the shared zod schema on the server.
5. All links rendered with `target="_blank" rel="noopener noreferrer"`; only allow `http(s)` URLs.
6. In production only Google sign-in is enabled; the Email provider stays off in Supabase (see the launch checklist).
7. AI calls (Phase 2) happen server-side only; never expose API keys.

---

## 8. Coding conventions

- Server Components by default; `"use client"` only where interactivity is needed.
- All mutations through **Server Actions** in `src/server/actions/`, returning `{ ok: true, data } | { ok: false, error }`. Show results with sonner toasts.
- Use optimistic UI for status changes (Kanban drag, quick status dropdown); roll back on error.
- No `any`. Use generated types from `src/types/database.ts`.
- One zod schema per entity in `lib/validations/`, shared by the form and the action.
- Formatting helpers in `lib/format.ts`:
  - CTC → `₹12 LPA` / `₹8–12 LPA`; stipend → `₹25,000/month`; null → "Not disclosed".
  - Experience → `Fresher`, `0–2 yrs`, `2+ yrs`.
  - Dates → `12 Oct 2026` (en-IN); relative ("3 days ago") in lists.
- Status colors defined once in `lib/constants.ts` and reused (badge, Kanban column, charts).
- Every page needs loading, empty and error states. Empty states should have a clear call to action.
- Responsive down to 360px width. Keyboard-accessible forms and dialogs.
- Small, focused components; files under ~250 lines where practical.
- Playwright tests sign up fresh users with unique Gmail plus-addresses built from `E2E_EMAIL_BASE` (in `.env.local`): `name+e2e-<timestamp>@gmail.com`, so runs never collide. (`example.com` is rejected by Supabase Auth — its domain can't receive mail.) Requires the Email provider ON and email confirmation OFF, so run it against the dev Supabase project, never production.
- **Testing Google sign-in:** Google blocks automated sign-ins. `e2e/google-auth.spec.ts` covers the button, the callback URL, unsafe `next` values and the cancel message. Test by hand after any auth change: (1) new Google user lands on the dashboard with the right name; (2) log out and back in, same data; (3) open `/board` logged out, sign in, land on `/board`; (4) cancel at Google, see the message; (5) repeat 1 on a phone; (6) use a Google account that is not the project owner's; (7) in production, no email forms are shown.
- Commit after each completed step with a clear message (e.g. `feat(resumes): upload and signed-url preview`).
- Commit messages and PR descriptions must not include Co-Authored-By trailers or any Claude / AI attribution lines. Author is the user only. (Enforced via `attribution` in `.claude/settings.json`.)

---

## 9. Roadmap & progress

Update checkboxes as work completes.

### Phase 1 — MVP
- [x] Project scaffold (Next.js, Tailwind, shadcn/ui, ESLint, Vitest, Playwright), `.env.example`
- [x] Supabase clients + auth (email/password signup, login, logout, callback, protected routes)
- [x] Migration: enums, `profiles`, `resumes`, `applications`, `status_history`, triggers, indexes, RLS, storage bucket + policies
- [x] App shell: sidebar/topbar nav, mobile nav, user menu
- [x] Applications: create/edit form (grouped sections), delete with confirm, archive
- [x] Applications table: sort, search (company/role), filters (status, job type, work mode, source), column visibility
- [x] Application detail page: all fields, links, linked resume, status history timeline, quick status change
- [x] Kanban board: one column per status, drag to change status (optimistic)
- [x] Resume library: upload PDF, label, set default, preview (signed URL), delete (warn if linked to applications)
- [x] Dashboard: count per status, recent applications, upcoming deadlines/follow-ups
- [x] Landing page (public) with sign-up CTA
- [x] Tests: zod schemas + formatters (Vitest); signup → add application → move on board (Playwright)
- [ ] Google sign-in, with production Google-only (code done; tick once it works on the live site)

### Phase 2
- [ ] AI JD parser: paste JD → extract company, role, skills, experience, comp, work mode → prefill form
- [ ] Reminders: follow-up and deadline alerts; auto-flag `ghosted` after N days with no status change (user-configurable)
- [ ] Duplicate warning (same company + similar role)
- [ ] Analytics dashboard: response rate by source / resume version / job type, applications over time, top skills
- [ ] Interview log: rounds, questions bank (filter by company/topic), weak-topic & drop-off-stage insights

### Phase 3
- [ ] Chrome extension (Manifest V3): one-click "Save job" from LinkedIn/career pages
- [ ] Resume ↔ JD match score with missing keywords
- [ ] Gmail integration for automatic status updates
- [ ] Calendar view + Google Calendar sync
- [ ] Offer comparison table
- [ ] CSV import/export

### Before production launch
- [x] Create a separate dev Supabase project (`applytrack-dev`), apply the migrations, point `.env.local` at it; the existing project becomes production-only
- [ ] Google Cloud: OAuth consent screen (External, In production) and a web client with the production callback `https://tixasonanvhbhjowgleb.supabase.co/auth/v1/callback`
- [ ] Production Supabase: enable the Google provider; apply the `profile_name_from_google` migration
- [ ] Vercel: `NEXT_PUBLIC_EMAIL_AUTH_ENABLED=false` (Production), then deploy
- [ ] Run the manual Google test plan on the live site (section 8)
- [ ] Production Supabase: turn off the **Email** provider (keep "Allow new users to sign up" ON, or new Google users are blocked)
- [x] Deploy to Vercel (functions in `sin1`)
- [x] Set the production Site URL (`https://applytrack-pearl.vercel.app`) and redirect URLs (`https://applytrack-pearl.vercel.app/**`, keep `http://localhost:3000/**`) in Supabase Auth
- [ ] Review and delete old email/password accounts in production (test users, unconfirmed addresses)

**Optional** (only if email/password is ever re-enabled in production):
- [ ] Set up custom SMTP for auth emails (Supabase's built-in email has low rate limits)
- [ ] Turn email confirmation back ON in Supabase Auth

---

## 10. Working rules for Claude Code

- Read this file at the start of every session.
- Plan before large changes; work in small steps; verify (lint, typecheck, build, tests) after each step.
- Don't start a later phase's features unless asked.
- Never edit an applied migration — create a new one. Regenerate `src/types/database.ts` after every schema change.
- Ask the user before: adding a new paid service, changing the stack, or deleting data/files.
- If something in this file is ambiguous or conflicts with what the user asks, ask.

### Maintaining this file
Whenever the user asks for a feature/schema/stack/convention change, **update CLAUDE.md in the same task**: schema section, roadmap checkboxes, conventions, and commands. This file must always describe the project as it actually is.
