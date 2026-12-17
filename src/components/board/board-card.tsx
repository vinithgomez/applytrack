"use client";

import Link from "next/link";
import { useDraggable } from "@dnd-kit/core";
import { CalendarClock, MoveRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { StatusDot } from "@/components/applications/status-badge";
import { APPLICATION_STATUSES, JOB_TYPE_LABELS, STATUS_META, type ApplicationStatus } from "@/lib/constants";
import { formatComp, formatRelativeDay } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ApplicationListItem } from "@/server/queries/applications";

export function CardBody({ app, onMove }: { app: ApplicationListItem; onMove?: (status: ApplicationStatus) => void }) {
  return (
    <>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <Link
            href={`/applications/${app.id}`}
            className="block truncate font-medium underline-offset-4 hover:underline"
            onPointerDown={(e) => e.stopPropagation()}
          >
            {app.company_name}
          </Link>
          <p className="truncate text-sm text-muted-foreground">{app.role_title}</p>
        </div>
        {onMove && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon-xs"
                className="shrink-0 text-muted-foreground"
                aria-label={`Move ${app.company_name} to another status`}
                onPointerDown={(e) => e.stopPropagation()}
                onKeyDown={(e) => e.stopPropagation()}
              >
                <MoveRight />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Move to</DropdownMenuLabel>
              {APPLICATION_STATUSES.filter((s) => s !== app.status).map((s) => (
                <DropdownMenuItem key={s} onSelect={() => onMove(s)}>
                  <StatusDot status={s} />
                  {STATUS_META[s].label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
        <span>{JOB_TYPE_LABELS[app.job_type]}</span>
        {app.comp_type !== "not_disclosed" && <span>· {formatComp(app)}</span>}
        {app.deadline && (
          <span className="inline-flex items-center gap-1">
            · <CalendarClock className="size-3" /> {formatRelativeDay(app.deadline)}
          </span>
        )}
      </div>
    </>
  );
}

export function BoardCard({ app, onMove }: { app: ApplicationListItem; onMove: (status: ApplicationStatus) => void }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: app.id, data: { status: app.status } });

  return (
    <li
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      aria-roledescription="Draggable application"
      aria-label={`${app.company_name}, ${app.role_title}. ${STATUS_META[app.status].label}.`}
      className={cn(
        "flex cursor-grab touch-manipulation flex-col gap-2 rounded-lg border bg-card p-3 shadow-xs outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/50 active:cursor-grabbing",
        isDragging && "opacity-40",
      )}
    >
      <CardBody app={app} onMove={onMove} />
    </li>
  );
}
