# ApplyTrack

A job & internship application tracker for college students and freshers.

Students apply to dozens of roles across LinkedIn, Naukri, Internshala, company career sites and campus drives, then lose track of where they applied, what stage they're at and which resume they sent. ApplyTrack keeps every application in one place: company, role, links, status, dates, pay, experience, skills and the exact resume version used.

It's built India-first (CTC in LPA, monthly stipends, Intern + PPO, CGPA cutoffs, backlogs, bonds), mobile-friendly, and private by default. Every row is locked to its owner with Postgres Row Level Security.

## Live demo

**<https://applytrack-pearl.vercel.app>**

## Features

- **Accounts**: Google sign-in (email/password is available behind an env flag), protected routes, profile settings, light/dark theme.
- **Applications**
  - Fast create/edit form with grouped, collapsible sections: essentials, details, pay & experience, skills & resume, portal & referral, campus drive, notes & JD.
  - CTC is entered in LPA and stipends in ₹/month; both are stored in rupees.
  - Archive/unarchive, and delete with confirmation.
- **Table**: search by company or role, filters (status, job type, work mode, source), sorting, column visibility and pagination. Phones get a card layout.
- **Detail page**: every field, safe external links, the linked resume, a status-history timeline and a quick status dropdown with optimistic updates.
- **Kanban board**: one column per status. Drag with mouse, touch (press and hold) or keyboard, or use a card's "Move to" menu. Updates are optimistic and roll back on failure.
- **Resume library**
  - Upload PDFs (up to 5 MB) straight to private storage. Label them, add notes and set a default.
  - Preview or download through 60-second signed URLs.
  - Deleting a resume warns you if it's linked to applications.
- **Dashboard**: count per status (each links to the filtered table), upcoming deadlines and follow-ups, and recently added applications.
- **Landing page** with a sign-up call to action.
- Every page has loading, empty and error states, and works down to 360px wide.

## Screenshots

_Coming soon, after the first deployment._

<!--
Save the images in docs/screenshots/, then replace the line above with this table:

| Dashboard | Applications |
|---|---|
| ![Dashboard](docs/screenshots/dashboard.png) | ![Applications table](docs/screenshots/applications.png) |

| Board | Resumes |
|---|---|
| ![Kanban board](docs/screenshots/board.png) | ![Resume library](docs/screenshots/resumes.png) |
-->

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack) + TypeScript (strict) |
| UI | Tailwind CSS v4, shadcn/ui (Radix), lucide-react, sonner, next-themes |
| Forms & validation | react-hook-form + zod (one schema shared by the form and the Server Action) |
| Table / Kanban | TanStack Table, dnd-kit |
| Dates | date-fns (dates shown in IST, en-IN format) |
| Backend | Supabase: Postgres + RLS, Auth, Storage (`@supabase/ssr`) |
| Migrations | Supabase CLI (`supabase/migrations`) |
| Tests | Vitest (schemas, formatters), Playwright (end-to-end) |
| Deploy target | Vercel + hosted Supabase |

## How to Run Locally

### Prerequisites

- Node.js 20.9+ (22 recommended) and npm
- A free [Supabase](https://supabase.com) project

### 1. Install

```bash
git clone <your-repo-url> applytrack
cd applytrack
npm install
```

### 2. Configure environment

Copy `.env.example` to `.env.local` and fill in your project's values from the Supabase dashboard (**Project Settings → API**):

```bash
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...   # publishable key (the legacy anon key also works)
NEXT_PUBLIC_EMAIL_AUTH_ENABLED=true                # email/password forms; leave false for Google-only
E2E_EMAIL_BASE=yourname@gmail.com                  # only for Playwright tests
```

Never put the service-role key in this app.

### 3. Set up the database

```bash
npx supabase login
npx supabase link --project-ref <project-ref>
npx supabase db push --remote
```

This creates the enums, tables, triggers, RLS policies and the private `resumes` storage bucket.

For local development and the Playwright tests, turn **off** "Confirm email" in **Authentication → Sign In / Providers → Email**. If you use email/password in production, set up SMTP and keep it on there.

For Google sign-in, create a Google OAuth web client with the redirect URI `https://<project-ref>.supabase.co/auth/v1/callback`, then enter its client ID and secret in **Authentication → Sign In / Providers → Google**. Add `http://localhost:3000/**` to the Supabase redirect URLs.

### 4. Run

```bash
npm run dev
```

Open <http://localhost:3000>, sign up, and add your first application.

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | `next typegen` + `tsc --noEmit` |
| `npm run test` | Vitest unit tests |
| `npm run test:e2e` | Playwright tests (starts the dev server; creates a real test user each run) |

After changing the schema, regenerate types:

```bash
npx supabase gen types typescript --remote --schema public > src/types/database.ts
```

## Project docs

`CLAUDE.md` is the source of truth for the data model, security rules, conventions and roadmap.
