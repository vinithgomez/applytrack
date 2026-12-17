import { describe, expect, it } from "vitest";
import { countByStatus, recentApplications, upcomingReminders } from "@/lib/dashboard";
import type { ApplicationStatus } from "@/lib/constants";

const app = (
  id: string,
  status: ApplicationStatus,
  extra: { deadline?: string; follow_up_on?: string; created_at?: string } = {},
) => ({
  id,
  status,
  deadline: extra.deadline ?? null,
  follow_up_on: extra.follow_up_on ?? null,
  created_at: extra.created_at ?? "2026-12-01T00:00:00Z",
});

describe("dashboard helpers", () => {
  it("counts every status, including zeros", () => {
    const counts = countByStatus([app("a", "applied"), app("b", "applied"), app("c", "offer")]);
    expect(counts).toMatchObject({ applied: 2, offer: 1, saved: 0, withdrawn: 0 });
    expect(Object.keys(counts)).toHaveLength(8);
  });

  it("lists upcoming deadlines and follow-ups for open applications, sorted by date", () => {
    const today = "2026-12-18";
    const r = upcomingReminders(
      [
        app("deadline-soon", "saved", { deadline: "2026-12-20" }),
        app("deadline-past", "applied", { deadline: "2026-12-10" }),
        app("deadline-far", "applied", { deadline: "2027-02-01" }),
        app("followup-overdue", "interview", { follow_up_on: "2026-12-15" }),
        app("closed", "rejected", { deadline: "2026-12-19", follow_up_on: "2026-12-19" }),
      ],
      today,
    );
    expect(r.map((x) => [x.app.id, x.kind, x.overdue])).toEqual([
      ["followup-overdue", "follow_up", true],
      ["deadline-soon", "deadline", false],
    ]);
  });

  it("returns the most recently added first", () => {
    const r = recentApplications(
      [
        app("old", "applied", { created_at: "2026-01-01T00:00:00Z" }),
        app("new", "applied", { created_at: "2026-12-01T00:00:00Z" }),
        app("mid", "applied", { created_at: "2026-06-01T00:00:00Z" }),
      ],
      2,
    );
    expect(r.map((x) => x.id)).toEqual(["new", "mid"]);
  });
});
