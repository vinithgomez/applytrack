import { describe, expect, it } from "vitest";
import {
  formatBytes,
  formatComp,
  formatDate,
  formatExperience,
  formatLpa,
  formatRelativeDay,
  isHttpUrl,
  lakhsToRupees,
  normalizeSkills,
  rupeesToLakhs,
  todayIso,
} from "@/lib/format";

describe("money", () => {
  it("converts between lakhs and rupees", () => {
    expect(lakhsToRupees(12.5)).toBe(1_250_000);
    expect(lakhsToRupees(4.333)).toBe(433_300);
    expect(rupeesToLakhs(800_000)).toBe(8);
  });

  it("formats CTC as LPA", () => {
    expect(formatComp({ comp_type: "ctc_annual", comp_min: 1_200_000, comp_max: 1_200_000 })).toBe("₹12 LPA");
    expect(formatComp({ comp_type: "ctc_annual", comp_min: 800_000, comp_max: 1_200_000 })).toBe("₹8–12 LPA");
    expect(formatComp({ comp_type: "ctc_annual", comp_min: 450_000, comp_max: null })).toBe("₹4.5+ LPA");
    expect(formatComp({ comp_type: "ctc_annual", comp_min: null, comp_max: 600_000 })).toBe("₹Up to 6 LPA");
  });

  it("formats stipends per month with Indian grouping", () => {
    expect(formatComp({ comp_type: "stipend_monthly", comp_min: 25_000, comp_max: null })).toBe("₹25,000+/month");
    expect(formatComp({ comp_type: "stipend_monthly", comp_min: 100_000, comp_max: 100_000 })).toBe("₹1,00,000/month");
    expect(formatComp({ comp_type: "stipend_monthly", comp_min: 20_000, comp_max: 25_000 })).toBe(
      "₹20,000–25,000/month",
    );
  });

  it("handles unpaid and missing values", () => {
    expect(formatComp({ comp_type: "unpaid", comp_min: null, comp_max: null })).toBe("Unpaid");
    expect(formatComp({ comp_type: "not_disclosed", comp_min: null, comp_max: null })).toBe("Not disclosed");
    expect(formatComp({ comp_type: "ctc_annual", comp_min: null, comp_max: null })).toBe("Not disclosed");
    expect(formatComp({ comp_type: null, comp_min: 5, comp_max: 5 })).toBe("Not disclosed");
    expect(formatLpa(5_200_000)).toBe("₹52 LPA");
    expect(formatLpa(null)).toBe("Not disclosed");
  });
});

describe("formatExperience", () => {
  it.each([
    [0, 0, "Fresher"],
    [null, 0, "Fresher"],
    [0, 2, "0–2 yrs"],
    [2, null, "2+ yrs"],
    [1, 1, "1 yr"],
    [3, 3, "3 yrs"],
    [null, 1, "Up to 1 yr"],
    [null, 4, "Up to 4 yrs"],
    [1.5, 3, "1.5–3 yrs"],
    [null, null, "Not specified"],
  ] as const)("(%s, %s) → %s", (min, max, expected) => {
    expect(formatExperience(min, max)).toBe(expected);
  });
});

describe("dates", () => {
  it("formats dates in en-IN style", () => {
    expect(formatDate("2026-10-12")).toBe("12 Oct 2026");
    expect(formatDate(null)).toBe("—");
  });

  it("uses India's date for today regardless of UTC", () => {
    // 20:00 UTC on 31 Dec is already 1 Jan in IST (+05:30).
    expect(todayIso(new Date("2026-12-31T20:00:00Z"))).toBe("2027-01-01");
    expect(todayIso(new Date("2026-12-31T10:00:00Z"))).toBe("2026-12-31");
  });

  it("describes days relative to today", () => {
    const today = "2026-12-18";
    expect(formatRelativeDay("2026-12-18", today)).toBe("today");
    expect(formatRelativeDay("2026-12-19", today)).toBe("tomorrow");
    expect(formatRelativeDay("2026-12-17", today)).toBe("yesterday");
    expect(formatRelativeDay("2026-12-25", today)).toBe("in 7 days");
    expect(formatRelativeDay("2026-12-08", today)).toBe("10 days ago");
    expect(formatRelativeDay(null, today)).toBe("—");
  });
});

describe("misc", () => {
  it("normalizes skills", () => {
    expect(normalizeSkills(["  React ", "react", "Node  JS", "", "SQL", "sql "])).toEqual(["react", "node js", "sql"]);
  });

  it("accepts only http(s) URLs", () => {
    expect(isHttpUrl("https://careers.example.org/job/1")).toBe(true);
    expect(isHttpUrl("http://localhost:3000")).toBe(true);
    expect(isHttpUrl("javascript:alert(1)")).toBe(false);
    expect(isHttpUrl("ftp://files.example.org")).toBe(false);
    expect(isHttpUrl("not a url")).toBe(false);
  });

  it("formats file sizes", () => {
    expect(formatBytes(512)).toBe("512 B");
    expect(formatBytes(2048)).toBe("2 KB");
    expect(formatBytes(5 * 1024 * 1024)).toBe("5.0 MB");
    expect(formatBytes(null)).toBe("—");
  });
});
