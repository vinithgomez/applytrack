"use client";

import { useDroppable } from "@dnd-kit/core";
import { BoardCard } from "@/components/board/board-card";
import { StatusDot } from "@/components/applications/status-badge";
import { STATUS_META, type ApplicationStatus } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { ApplicationListItem } from "@/server/queries/applications";

export function BoardColumn({
  status,
  apps,
  onMove,
}: {
  status: ApplicationStatus;
  apps: ApplicationListItem[];
  onMove: (id: string, status: ApplicationStatus) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  const meta = STATUS_META[status];

  return (
    <section
      ref={setNodeRef}
      aria-label={`${meta.label} column, ${apps.length} applications`}
      className={cn(
        "flex w-[82vw] max-w-72 shrink-0 snap-start flex-col rounded-xl border p-2 transition-colors sm:w-72",
        meta.column,
        isOver && "ring-2 ring-primary/60",
      )}
    >
      <header className="flex items-center gap-2 px-1.5 pt-1 pb-2.5">
        <StatusDot status={status} />
        <h2 className="text-sm font-medium">{meta.label}</h2>
        <span className="ml-auto rounded-md bg-background/80 px-1.5 text-xs text-muted-foreground tabular-nums">
          {apps.length}
        </span>
      </header>
      <ul className="flex min-h-24 flex-1 flex-col gap-2">
        {apps.map((a) => (
          <BoardCard key={a.id} app={a} onMove={(s) => onMove(a.id, s)} />
        ))}
        {apps.length === 0 && (
          <li className="grid flex-1 place-items-center rounded-lg border border-dashed px-3 py-6 text-center text-xs text-muted-foreground">
            Drop here
          </li>
        )}
      </ul>
    </section>
  );
}
