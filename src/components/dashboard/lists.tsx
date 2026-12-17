import Link from "next/link";
import { AlarmClock, CalendarClock } from "lucide-react";
import { StatusBadge } from "@/components/applications/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Reminder } from "@/lib/dashboard";
import { formatDate, formatRelative, formatRelativeDay } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ApplicationListItem } from "@/server/queries/applications";

function Row({ app, children }: { app: ApplicationListItem; children: React.ReactNode }) {
  return (
    <li>
      <Link
        href={`/applications/${app.id}`}
        className="-mx-2 flex items-center justify-between gap-3 rounded-lg px-2 py-2 outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium">{app.company_name}</span>
          <span className="block truncate text-xs text-muted-foreground">{app.role_title}</span>
        </span>
        {children}
      </Link>
    </li>
  );
}

export function RecentList({ apps }: { apps: ApplicationListItem[] }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">Recently added</CardTitle>
        <Link href="/applications" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
          View all
        </Link>
      </CardHeader>
      <CardContent>
        <ul className="flex flex-col">
          {apps.map((a) => (
            <Row key={a.id} app={a}>
              <span className="flex shrink-0 flex-col items-end gap-1">
                <StatusBadge status={a.status} />
                <span className="text-xs text-muted-foreground">{formatRelative(a.created_at)}</span>
              </span>
            </Row>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

export function UpcomingList({ reminders, today }: { reminders: Reminder<ApplicationListItem>[]; today: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Coming up</CardTitle>
        <p className="text-sm text-muted-foreground">Deadlines and follow-ups in the next 2 weeks</p>
      </CardHeader>
      <CardContent>
        {reminders.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            Nothing due. Set a deadline or follow-up date on an application to see it here.
          </p>
        ) : (
          <ul className="flex flex-col">
            {reminders.map((r) => {
              const Icon = r.kind === "deadline" ? CalendarClock : AlarmClock;
              const urgent = r.overdue || r.date === today;
              return (
                <Row key={`${r.app.id}-${r.kind}`} app={r.app}>
                  <span className="flex shrink-0 flex-col items-end gap-0.5 text-right">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 text-xs font-medium",
                        urgent ? "text-red-600 dark:text-red-400" : "text-foreground",
                      )}
                    >
                      <Icon className="size-3.5" />
                      {r.kind === "deadline" ? "Deadline" : "Follow up"} {formatRelativeDay(r.date, today)}
                    </span>
                    <span className="text-xs text-muted-foreground">{formatDate(r.date)}</span>
                  </span>
                </Row>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
