import Link from "next/link";
import { StatusDot } from "@/components/applications/status-badge";
import { APPLICATION_STATUSES, STATUS_META, type ApplicationStatus } from "@/lib/constants";

export function StatusTiles({ counts }: { counts: Record<ApplicationStatus, number> }) {
  return (
    <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {APPLICATION_STATUSES.map((s) => (
        <li key={s}>
          <Link
            href={`/applications?status=${s}`}
            className="flex flex-col gap-1 rounded-xl border bg-card p-3 transition-colors outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <span className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <StatusDot status={s} />
              {STATUS_META[s].label}
            </span>
            <span className="text-2xl font-semibold tabular-nums">{counts[s]}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
