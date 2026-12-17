import Link from "next/link";
import { CalendarClock } from "lucide-react";
import { ApplicationActions } from "@/components/applications/application-actions";
import { StatusBadge } from "@/components/applications/status-badge";
import { JOB_TYPE_LABELS } from "@/lib/constants";
import { formatComp, formatDate, formatRelativeDay } from "@/lib/format";
import type { ApplicationListItem } from "@/server/queries/applications";

/** Phone layout for the applications list (the table is hidden below md). */
export function ApplicationCards({ rows }: { rows: ApplicationListItem[] }) {
  return (
    <ul className="flex flex-col gap-2 md:hidden">
      {rows.map((a) => (
        <li key={a.id} className="relative flex flex-col gap-2 rounded-xl border bg-card p-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <Link href={`/applications/${a.id}`} className="font-medium after:absolute after:inset-0">
                {a.company_name}
              </Link>
              <p className="truncate text-sm text-muted-foreground">{a.role_title}</p>
            </div>
            <div className="relative z-10">
              <ApplicationActions id={a.id} company={a.company_name} archived={a.archived} compact />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <StatusBadge status={a.status} />
            <span>{JOB_TYPE_LABELS[a.job_type]}</span>
            <span>{formatComp(a)}</span>
            {a.applied_on && <span>Applied {formatDate(a.applied_on)}</span>}
            {a.deadline && (
              <span className="inline-flex items-center gap-1">
                <CalendarClock className="size-3.5" /> Due {formatRelativeDay(a.deadline)}
              </span>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
