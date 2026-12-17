"use client";

import { useOptimistic, useTransition } from "react";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StatusDot } from "@/components/applications/status-badge";
import { APPLICATION_STATUSES, STATUS_META, type ApplicationStatus } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { updateApplicationStatus } from "@/server/actions/applications";

/** Status dropdown with optimistic update; reverts automatically if the save fails. */
export function QuickStatus({
  id,
  status,
  className,
}: {
  id: string;
  status: ApplicationStatus;
  className?: string;
}) {
  const [optimistic, setOptimistic] = useOptimistic(status);
  const [, startTransition] = useTransition();

  const change = (next: ApplicationStatus) => {
    if (next === optimistic) return;
    startTransition(async () => {
      setOptimistic(next);
      try {
        const result = await updateApplicationStatus(id, next);
        if (result.ok) toast.success(`Moved to ${STATUS_META[next].label}`);
        else toast.error(result.error);
      } catch {
        // Network failure: the optimistic value reverts when the transition ends.
        toast.error("You're offline or the server is unreachable. Status not changed.");
      }
    });
  };

  return (
    <Select value={optimistic} onValueChange={(v) => change(v as ApplicationStatus)}>
      <SelectTrigger
        aria-label="Change status"
        className={cn("h-9 gap-2 border-transparent font-medium", STATUS_META[optimistic].badge, className)}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent position="popper" align="end">
        {APPLICATION_STATUSES.map((s) => (
          <SelectItem key={s} value={s}>
            <span className="flex items-center gap-2">
              <StatusDot status={s} />
              {STATUS_META[s].label}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
