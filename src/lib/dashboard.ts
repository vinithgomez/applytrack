import { addDays, format, parseISO } from "date-fns";
import { APPLICATION_STATUSES, STATUS_META, type ApplicationStatus } from "@/lib/constants";

type Item = {
  id: string;
  status: ApplicationStatus;
  deadline: string | null;
  follow_up_on: string | null;
  created_at: string;
};

export type Reminder<T> = { app: T; kind: "deadline" | "follow_up"; date: string; overdue: boolean };

export function countByStatus(items: readonly Item[]): Record<ApplicationStatus, number> {
  const counts = Object.fromEntries(APPLICATION_STATUSES.map((s) => [s, 0])) as Record<ApplicationStatus, number>;
  for (const a of items) counts[a.status] += 1;
  return counts;
}

/**
 * Deadlines from today up to `days` ahead, and follow-ups due within `days` (overdue ones included).
 * Closed applications (offer, rejected, ghosted, withdrawn) are skipped. Sorted by date.
 */
export function upcomingReminders<T extends Item>(items: readonly T[], today: string, days = 14): Reminder<T>[] {
  const until = format(addDays(parseISO(today), days), "yyyy-MM-dd");
  const out: Reminder<T>[] = [];
  for (const app of items) {
    if (STATUS_META[app.status].closed) continue;
    if (app.deadline && app.deadline >= today && app.deadline <= until) {
      out.push({ app, kind: "deadline", date: app.deadline, overdue: false });
    }
    if (app.follow_up_on && app.follow_up_on <= until) {
      out.push({ app, kind: "follow_up", date: app.follow_up_on, overdue: app.follow_up_on < today });
    }
  }
  return out.sort((a, b) => a.date.localeCompare(b.date));
}

export function recentApplications<T extends Item>(items: readonly T[], limit = 5): T[] {
  return [...items].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, limit);
}
