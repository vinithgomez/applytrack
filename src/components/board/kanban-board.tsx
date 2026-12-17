"use client";

import { useId, useMemo, useOptimistic, useState, useTransition } from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { toast } from "sonner";
import { BoardColumn } from "@/components/board/board-column";
import { CardBody } from "@/components/board/board-card";
import { columnCoordinates } from "@/components/board/keyboard";
import { APPLICATION_STATUSES, STATUS_META, type ApplicationStatus } from "@/lib/constants";
import { updateApplicationStatus } from "@/server/actions/applications";
import type { ApplicationListItem } from "@/server/queries/applications";

type Move = { id: string; status: ApplicationStatus };

const statusLabel = (id: unknown) =>
  typeof id === "string" && id in STATUS_META ? STATUS_META[id as ApplicationStatus].label : "";

export function KanbanBoard({ applications }: { applications: ApplicationListItem[] }) {
  const dndId = useId();
  const [, startTransition] = useTransition();
  const [activeId, setActiveId] = useState<string | null>(null);
  // Optimistic moves; they revert automatically if the server action fails.
  const [apps, applyMove] = useOptimistic(applications, (state, move: Move) =>
    state.map((a) => (a.id === move.id ? { ...a, status: move.status } : a)),
  );

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: columnCoordinates }),
  );

  const byStatus = useMemo(() => {
    const map = Object.fromEntries(APPLICATION_STATUSES.map((s) => [s, [] as ApplicationListItem[]])) as Record<
      ApplicationStatus,
      ApplicationListItem[]
    >;
    for (const a of apps) map[a.status].push(a);
    return map;
  }, [apps]);

  const nameOf = (id: unknown) => apps.find((a) => a.id === id)?.company_name ?? "Application";

  const move = (id: string, status: ApplicationStatus) => {
    const current = apps.find((a) => a.id === id);
    if (!current || current.status === status) return;
    startTransition(async () => {
      applyMove({ id, status });
      try {
        const result = await updateApplicationStatus(id, status);
        if (!result.ok) toast.error(result.error);
      } catch {
        toast.error(`Couldn't move ${current.company_name}. Check your connection and try again.`);
      }
    });
  };

  const onDragStart = ({ active }: DragStartEvent) => setActiveId(String(active.id));
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    setActiveId(null);
    if (over) move(String(active.id), over.id as ApplicationStatus);
  };

  const announcements: Announcements = {
    onDragStart: ({ active }) => `Picked up ${nameOf(active.id)}. Use left and right arrows to change column.`,
    onDragOver: ({ active, over }) => (over ? `${nameOf(active.id)} is over ${statusLabel(over.id)}.` : undefined),
    onDragEnd: ({ active, over }) =>
      over ? `${nameOf(active.id)} moved to ${statusLabel(over.id)}.` : `${nameOf(active.id)} dropped.`,
    onDragCancel: ({ active }) => `Moving ${nameOf(active.id)} was cancelled.`,
  };

  const activeApp = activeId ? apps.find((a) => a.id === activeId) : undefined;

  return (
    <DndContext
      id={dndId}
      sensors={sensors}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragCancel={() => setActiveId(null)}
      accessibility={{
        announcements,
        screenReaderInstructions: {
          draggable:
            "To move an application, press Space or Enter, use the arrow keys to choose a column, then press Space or Enter again. Press Escape to cancel.",
        },
      }}
    >
      <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-4 md:-mx-8 md:snap-none md:px-8">
        {APPLICATION_STATUSES.map((s) => (
          <BoardColumn key={s} status={s} apps={byStatus[s]} onMove={move} />
        ))}
      </div>
      <DragOverlay dropAnimation={null}>
        {activeApp && (
          <div className="flex w-72 rotate-2 cursor-grabbing flex-col gap-2 rounded-lg border bg-card p-3 shadow-lg">
            <CardBody app={activeApp} />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}
