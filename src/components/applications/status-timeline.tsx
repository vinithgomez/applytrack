import { StatusDot } from "@/components/applications/status-badge";
import { STATUS_META, type ApplicationStatus } from "@/lib/constants";
import { formatDateTime } from "@/lib/format";

type Entry = { id: string; from_status: ApplicationStatus | null; to_status: ApplicationStatus; changed_at: string };

/** Newest-first list of status changes, written by the DB trigger. */
export function StatusTimeline({ entries }: { entries: Entry[] }) {
  if (entries.length === 0) return <p className="text-sm text-muted-foreground">No status changes yet.</p>;
  return (
    <ol className="relative flex flex-col gap-4 border-l pl-5">
      {entries.map((e) => (
        <li key={e.id} className="relative">
          <StatusDot status={e.to_status} className="absolute top-1.5 -left-[25px] size-2.5 ring-4 ring-card" />
          <p className="text-sm">
            {e.from_status ? (
              <>
                <span className="text-muted-foreground">{STATUS_META[e.from_status].label} → </span>
                <span className="font-medium">{STATUS_META[e.to_status].label}</span>
              </>
            ) : (
              <>
                <span className="text-muted-foreground">Added as </span>
                <span className="font-medium">{STATUS_META[e.to_status].label}</span>
              </>
            )}
          </p>
          <time dateTime={e.changed_at} className="text-xs text-muted-foreground">
            {formatDateTime(e.changed_at)}
          </time>
        </li>
      ))}
    </ol>
  );
}
