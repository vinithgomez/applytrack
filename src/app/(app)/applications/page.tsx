import type { Metadata } from "next";
import Link from "next/link";
import { Archive, BriefcaseBusiness, Plus } from "lucide-react";
import { ApplicationsTable } from "@/components/applications/table/applications-table";
import { EmptyState } from "@/components/layout/empty-state";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { APPLICATION_STATUSES, type ApplicationStatus } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { listApplications } from "@/server/queries/applications";

export const metadata: Metadata = { title: "Applications" };

function parseStatuses(value: string | string[] | undefined): ApplicationStatus[] {
  const raw = (Array.isArray(value) ? value : (value ?? "").split(",")).filter(Boolean);
  return raw.filter((s): s is ApplicationStatus => (APPLICATION_STATUSES as readonly string[]).includes(s));
}

export default async function ApplicationsPage({ searchParams }: PageProps<"/applications">) {
  const params = await searchParams;
  const archived = params.view === "archived";
  const applications = await listApplications({ archived });

  const tab = (href: string, label: string, active: boolean) => (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
        active && "bg-background text-foreground shadow-sm",
      )}
    >
      {label}
    </Link>
  );

  return (
    <>
      <PageHeader
        title="Applications"
        description={`${applications.length} ${archived ? "archived" : "active"}`}
        actions={
          <Button asChild className="max-md:hidden">
            <Link href="/applications/new">
              <Plus /> Add application
            </Link>
          </Button>
        }
      />
      <nav aria-label="Active or archived" className="flex w-fit gap-1 rounded-lg bg-muted p-1">
        {tab("/applications", "Active", !archived)}
        {tab("/applications?view=archived", "Archived", archived)}
      </nav>

      {applications.length === 0 ? (
        archived ? (
          <EmptyState
            icon={Archive}
            title="Nothing archived"
            description="Archive old applications to hide them from your list, board and dashboard without deleting them."
          />
        ) : (
          <EmptyState
            icon={BriefcaseBusiness}
            title="No applications yet"
            description="Add the jobs and internships you've applied to. It takes under 30 seconds each."
            action={
              <Button asChild>
                <Link href="/applications/new">
                  <Plus /> Add your first application
                </Link>
              </Button>
            }
          />
        )
      ) : (
        <ApplicationsTable
          key={archived ? "archived" : "active"}
          applications={applications}
          initialFilters={{ status: parseStatuses(params.status) }}
        />
      )}
    </>
  );
}
