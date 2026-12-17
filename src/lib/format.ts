import { differenceInCalendarDays, format, formatDistanceToNowStrict, parseISO } from "date-fns";
import { IST_TIMEZONE, type CompType } from "@/lib/constants";

const LAKH = 100_000;
const inr = new Intl.NumberFormat("en-IN");
const lpa = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });

/** Rupees → lakhs per annum number (e.g. 1250000 → 12.5). */
export function rupeesToLakhs(rupees: number): number {
  return rupees / LAKH;
}

/** Lakhs → whole rupees (e.g. 12.5 → 1250000). */
export function lakhsToRupees(lakhs: number): number {
  return Math.round(lakhs * LAKH);
}

function range(min: number | null, max: number | null, fmt: (n: number) => string): string | null {
  if (min != null && max != null) return min === max ? fmt(min) : `${fmt(min)}–${fmt(max)}`;
  if (min != null) return `${fmt(min)}+`;
  if (max != null) return `Up to ${fmt(max)}`;
  return null;
}

/**
 * Compensation for display.
 * CTC → "₹12 LPA" / "₹8–12 LPA"; stipend → "₹25,000/month"; missing → "Not disclosed".
 */
export function formatComp(c: { comp_type: CompType | null; comp_min: number | null; comp_max: number | null }): string {
  if (c.comp_type === "unpaid") return "Unpaid";
  if (c.comp_type === "ctc_annual") {
    const r = range(c.comp_min, c.comp_max, (n) => lpa.format(rupeesToLakhs(n)));
    return r ? `₹${r} LPA` : "Not disclosed";
  }
  if (c.comp_type === "stipend_monthly") {
    const r = range(c.comp_min, c.comp_max, (n) => inr.format(n));
    return r ? `₹${r}/month` : "Not disclosed";
  }
  return "Not disclosed";
}

/** A single CTC amount in rupees → "₹12 LPA". */
export function formatLpa(rupees: number | null): string {
  return rupees == null ? "Not disclosed" : `₹${lpa.format(rupeesToLakhs(rupees))} LPA`;
}

const years = (n: number) => `${n}`;

/** Experience → "Fresher", "0–2 yrs", "2+ yrs", "3 yrs"; both null → "Not specified". */
export function formatExperience(min: number | null, max: number | null): string {
  if (min == null && max == null) return "Not specified";
  if ((min ?? 0) === 0 && max === 0) return "Fresher";
  if (min != null && max == null) return `${years(min)}+ yrs`;
  if (min == null && max != null) return `Up to ${years(max)} ${max === 1 ? "yr" : "yrs"}`;
  if (min === max) return `${years(min!)} ${min === 1 ? "yr" : "yrs"}`;
  return `${years(min!)}–${years(max!)} yrs`;
}

/** Today's date in India as "yyyy-MM-dd" (independent of the server's timezone). */
export function todayIso(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: IST_TIMEZONE }).format(now);
}

/** "2026-10-12" → "12 Oct 2026". */
export function formatDate(iso: string | null): string {
  if (!iso) return "—";
  return format(parseISO(iso), "d MMM yyyy");
}

/** Timestamp → "12 Oct 2026, 3:45 pm" in IST. */
export function formatDateTime(ts: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: IST_TIMEZONE,
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(ts));
}

/** Date-only value relative to today (IST): "today", "yesterday", "in 3 days", "5 days ago". */
export function formatRelativeDay(iso: string | null, today: string = todayIso()): string {
  if (!iso) return "—";
  const diff = differenceInCalendarDays(parseISO(iso), parseISO(today));
  if (diff === 0) return "today";
  if (diff === 1) return "tomorrow";
  if (diff === -1) return "yesterday";
  return diff > 0 ? `in ${diff} days` : `${-diff} days ago`;
}

/** Timestamp relative to now: "3 days ago". */
export function formatRelative(ts: string, now: Date = new Date()): string {
  const d = new Date(ts);
  if (Math.abs(now.getTime() - d.getTime()) < 60_000) return "just now";
  return formatDistanceToNowStrict(d, { addSuffix: true });
}

/** Bytes → "1.2 MB". */
export function formatBytes(bytes: number | null): string {
  if (bytes == null) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Trim, lowercase, drop empties and de-duplicate skills (order preserved). */
export function normalizeSkills(skills: readonly string[]): string[] {
  const out: string[] = [];
  for (const raw of skills) {
    const s = raw.trim().replace(/\s+/g, " ").toLowerCase();
    if (s && !out.includes(s)) out.push(s);
  }
  return out;
}

/** True for absolute http(s) URLs only. */
export function isHttpUrl(value: string): boolean {
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}
