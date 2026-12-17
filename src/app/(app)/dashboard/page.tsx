import type { Metadata } from "next";
import Link from "next/link";
import { FileText, Kanban, Plus, Rocket } from "lucide-react";
import { RecentList, UpcomingList } from "@/components/dashboard/lists";
import { StatusTiles } from "@/components/dashboard/status-tiles";
import { EmptyState } from "@/components/layout/empty-state";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { getProfile } from "@/lib/auth";
import { countByStatus, recentApplications, upcomingReminders } from "@/lib/dashboard";
import { todayIso } from "@/lib/format";
import { listApplications } from "@/server/queries/applications";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const [profile, applications] = await Promise.all([getProfile(), listApplications({ archived: false })]);
  const firstName = profile?.full_name?.split(" ")[0];
  const today = todayIso();
  const counts = countByStatus(applications);
  const active = counts.applied + counts.oa + counts.interview;

  const addButton = (
    <Button asChild>
      <Link href="/applications/new">
        <Plus /> Add application
      </Link>
    </Button>
  );

  if (applications.length === 0) {
    return (
      <>
        <PageHeader title={firstName ? `Hi ${firstName}` : "Welcome"} description="Let's get your job hunt organised." />
        <EmptyState
          icon={Rocket}
          title="Track your first application"
          description="Add a job or internship you've applied to (or plan to). Then watch it move from Applied to Offer."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              {addButton}
              <Button variant="outline" asChild>
                <Link href="/resumes">
                  <FileText /> Upload a resume
                </Link>
              </Button>
            </div>
          }
        />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title={firstName ? `Hi ${firstName}` : "Dashboard"}
        description={`${applications.length} application${applications.length === 1 ? "" : "s"} · ${active} in progress · ${counts.offer} offer${counts.offer === 1 ? "" : "s"}`}
        actions={
          <div className="flex gap-2 max-md:hidden">
            <Button variant="outline" asChild>
              <Link href="/board">
                <Kanban /> Board
              </Link>
            </Button>
            {addButton}
          </div>
        }
      />
      <StatusTiles counts={counts} />
      <div className="grid gap-6 lg:grid-cols-2">
        <UpcomingList reminders={upcomingReminders(applications, today).slice(0, 8)} today={today} />
        <RecentList apps={recentApplications(applications)} />
      </div>
    </>
  );
}
