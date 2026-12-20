import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BellRing, FileStack, IndianRupee, Kanban, ListFilter, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { BoardPreview } from "@/components/landing/board-preview";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: { absolute: "ApplyTrack — track every job & internship application" },
  description:
    "One place for every job and internship you apply to: LinkedIn, Naukri, Internshala, career sites and campus drives. Free for students.",
  // Proves site ownership to Google Search Console. Removing it un-verifies the site.
  verification: { google: "q-tibyhtrPENKnHJxJMDiWh6BT4oBDOu7lt3gfU1Tok" },
};

const FEATURES = [
  {
    icon: ListFilter,
    title: "Every application, one list",
    text: "Company, role, links, dates, source and notes. Search, sort and filter in a second.",
  },
  {
    icon: Kanban,
    title: "Drag from Applied to Offer",
    text: "A board with a column per stage: OA, interview, offer, rejected or ghosted.",
  },
  {
    icon: IndianRupee,
    title: "Made for Indian hiring",
    text: "CTC in LPA, monthly stipends, Intern + PPO, CGPA cutoffs, backlogs and bonds.",
  },
  {
    icon: FileStack,
    title: "Know which resume you sent",
    text: "Keep every resume version and link the exact one to each application.",
  },
  {
    icon: BellRing,
    title: "Never miss a deadline",
    text: "Upcoming deadlines and follow-ups on your dashboard, so nothing slips.",
  },
  {
    icon: ShieldCheck,
    title: "Private by default",
    text: "Your data is locked to your account at the database level. Nobody else can see it.",
  },
];

export default async function Home() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims?.sub);

  return (
    <div className="flex min-h-svh flex-col">
      <header className="sticky top-0 z-20 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 md:px-8">
          <Logo />
          <nav className="flex items-center gap-1">
            {signedIn ? (
              <Button asChild size="sm">
                <Link href="/dashboard">Open dashboard</Link>
              </Button>
            ) : (
              <>
                <Button asChild variant="ghost" size="sm">
                  <Link href="/login">Log in</Link>
                </Button>
                <Button asChild size="sm">
                  <Link href="/signup">Sign up free</Link>
                </Button>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="relative overflow-hidden">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 -top-40 h-96 bg-[radial-gradient(ellipse_at_center,var(--color-primary)_0%,transparent_65%)] opacity-15"
          />
          <div className="relative mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 pt-16 pb-12 text-center md:px-8 md:pt-24">
            <span className="rounded-full border bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
              For students & freshers · Free
            </span>
            <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-balance md:text-6xl">
              Stop losing track of where you applied.
            </h1>
            <p className="max-w-xl text-base text-balance text-muted-foreground md:text-lg">
              LinkedIn, Naukri, Internshala, company sites, campus drives — keep every job and internship application,
              its status and the resume you used in one place.
            </p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button asChild size="lg">
                <Link href={signedIn ? "/dashboard" : "/signup"}>
                  {signedIn ? "Go to your dashboard" : "Start tracking — it's free"} <ArrowRight />
                </Link>
              </Button>
              {!signedIn && (
                <Button asChild size="lg" variant="outline">
                  <Link href="/login">I already have an account</Link>
                </Button>
              )}
            </div>
            <div className="mt-8 w-full max-w-4xl">
              <BoardPreview />
            </div>
          </div>
        </section>

        <section className="border-t bg-muted/30">
          <div className="mx-auto max-w-6xl px-4 py-16 md:px-8">
            <h2 className="text-center text-2xl font-semibold tracking-tight md:text-3xl">
              Everything a placement season needs
            </h2>
            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map(({ icon: Icon, title, text }) => (
                <li key={title} className="rounded-xl border bg-card p-5">
                  <span className="grid size-9 place-items-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="size-4.5" aria-hidden />
                  </span>
                  <h3 className="mt-4 font-medium">{title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 py-16 text-center md:px-8">
          <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">Add your first application in 30 seconds</h2>
          <p className="max-w-md text-muted-foreground">Sign up with your email. No credit card, no spam.</p>
          <Button asChild size="lg">
            <Link href={signedIn ? "/applications/new" : "/signup"}>
              {signedIn ? "Add an application" : "Create free account"} <ArrowRight />
            </Link>
          </Button>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-sm text-muted-foreground sm:flex-row md:px-8">
          <span>© {new Date().getFullYear()} ApplyTrack</span>
          <Link href="/privacy" className="underline-offset-4 hover:text-foreground hover:underline">
            Privacy policy
          </Link>
          <span>Built for students, by students.</span>
        </div>
      </footer>
    </div>
  );
}
