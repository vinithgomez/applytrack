import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Archive, ArrowLeft, FileText, Pencil } from "lucide-react";
import { ApplicationActions } from "@/components/applications/application-actions";
import {
  CampusSection,
  LinksSection,
  NotesSection,
  OverviewSection,
  SkillsSection,
} from "@/components/applications/detail-sections";
import { QuickStatus } from "@/components/applications/quick-status";
import { StatusTimeline } from "@/components/applications/status-timeline";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatRelative } from "@/lib/format";
import { idSchema } from "@/lib/validations/application";
import { getApplication, getStatusHistory } from "@/server/queries/applications";

export async function generateMetadata({ params }: PageProps<"/applications/[id]">): Promise<Metadata> {
  const { id } = await params;
  const app = idSchema.safeParse(id).success ? await getApplication(id) : null;
  return { title: app ? `${app.company_name} · ${app.role_title}` : "Application" };
}

export default async function ApplicationPage({ params }: PageProps<"/applications/[id]">) {
  const { id } = await params;
  if (!idSchema.safeParse(id).success) notFound();
  const [app, history] = await Promise.all([getApplication(id), getStatusHistory(id)]);
  if (!app) notFound();

  return (
    <div className="flex flex-col gap-6">
      <Link
        href={app.archived ? "/applications?view=archived" : "/applications"}
        className="inline-flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Applications
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight break-words">{app.company_name}</h1>
          <p className="text-muted-foreground">{app.role_title}</p>
          <p className="mt-1 text-xs text-muted-foreground">Status updated {formatRelative(app.status_updated_at)}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <QuickStatus id={app.id} status={app.status} />
          <Button variant="outline" asChild>
            <Link href={`/applications/${app.id}/edit`}>
              <Pencil /> Edit
            </Link>
          </Button>
          <ApplicationActions id={app.id} company={app.company_name} archived={app.archived} afterDeleteHref="/applications" />
        </div>
      </div>

      {app.archived && (
        <p className="flex items-center gap-2 rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground">
          <Archive className="size-4" /> Archived — hidden from your list, board and dashboard.
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="flex min-w-0 flex-col gap-6">
          <OverviewSection a={app} />
          <LinksSection a={app} />
          <SkillsSection skills={app.skills} />
          <CampusSection a={app} />
          <NotesSection a={app} />
        </div>
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Resume used</CardTitle>
            </CardHeader>
            <CardContent>
              {app.resume ? (
                <a
                  href={`/resumes/${app.resume.id}/file`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-lg border p-3 hover:bg-muted/50"
                >
                  <FileText className="size-5 shrink-0 text-primary" />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">{app.resume.label}</span>
                    <span className="block truncate text-xs text-muted-foreground">{app.resume.file_name ?? "PDF"}</span>
                  </span>
                </a>
              ) : (
                <p className="text-sm text-muted-foreground">
                  None linked.{" "}
                  <Link href={`/applications/${app.id}/edit`} className="font-medium text-foreground underline-offset-4 hover:underline">
                    Link a resume
                  </Link>
                </p>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Status history</CardTitle>
            </CardHeader>
            <CardContent>
              <StatusTimeline entries={history} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
