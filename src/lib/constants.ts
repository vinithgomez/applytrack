import type { Database } from "@/types/database";

type Enums = Database["public"]["Enums"];
export type ApplicationStatus = Enums["application_status"];
export type JobType = Enums["job_type"];
export type WorkMode = Enums["work_mode"];
export type JobSource = Enums["job_source"];
export type CompType = Enums["comp_type"];

/** Enum values in display order. Mirrors the Postgres enums. */
export const APPLICATION_STATUSES = [
  "saved",
  "applied",
  "oa",
  "interview",
  "offer",
  "rejected",
  "ghosted",
  "withdrawn",
] as const satisfies readonly ApplicationStatus[];
export const JOB_TYPES = ["internship", "full_time", "intern_ppo"] as const satisfies readonly JobType[];
export const WORK_MODES = ["onsite", "hybrid", "remote"] as const satisfies readonly WorkMode[];
export const JOB_SOURCES = [
  "linkedin",
  "naukri",
  "internshala",
  "wellfound",
  "indeed",
  "company_site",
  "campus_drive",
  "referral",
  "other",
] as const satisfies readonly JobSource[];
export const COMP_TYPES = ["ctc_annual", "stipend_monthly", "unpaid", "not_disclosed"] as const satisfies readonly CompType[];

/**
 * Status colors — defined once, reused by badges, Kanban columns and (Phase 2) charts.
 * `badge`: pill background + text, `dot`: solid marker, `column`: tinted Kanban column.
 */
export const STATUS_META: Record<
  ApplicationStatus,
  { label: string; badge: string; dot: string; column: string; closed: boolean }
> = {
  saved: {
    label: "Saved",
    badge: "bg-slate-100 text-slate-700 dark:bg-slate-500/15 dark:text-slate-300",
    dot: "bg-slate-400",
    column: "bg-slate-50 dark:bg-slate-500/5",
    closed: false,
  },
  applied: {
    label: "Applied",
    badge: "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300",
    dot: "bg-blue-500",
    column: "bg-blue-50/70 dark:bg-blue-500/5",
    closed: false,
  },
  oa: {
    label: "OA / Online Test",
    badge: "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
    dot: "bg-violet-500",
    column: "bg-violet-50/70 dark:bg-violet-500/5",
    closed: false,
  },
  interview: {
    label: "Interview",
    badge: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
    dot: "bg-amber-500",
    column: "bg-amber-50/70 dark:bg-amber-500/5",
    closed: false,
  },
  offer: {
    label: "Offer",
    badge: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
    dot: "bg-emerald-500",
    column: "bg-emerald-50/70 dark:bg-emerald-500/5",
    closed: true,
  },
  rejected: {
    label: "Rejected",
    badge: "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300",
    dot: "bg-red-500",
    column: "bg-red-50/60 dark:bg-red-500/5",
    closed: true,
  },
  ghosted: {
    label: "Ghosted",
    badge: "bg-zinc-200 text-zinc-700 dark:bg-zinc-500/20 dark:text-zinc-300",
    dot: "bg-zinc-500",
    column: "bg-zinc-100/70 dark:bg-zinc-500/5",
    closed: true,
  },
  withdrawn: {
    label: "Withdrawn",
    badge: "bg-orange-100 text-orange-800 dark:bg-orange-500/15 dark:text-orange-300",
    dot: "bg-orange-500",
    column: "bg-orange-50/60 dark:bg-orange-500/5",
    closed: true,
  },
};

export const JOB_TYPE_LABELS: Record<JobType, string> = {
  internship: "Internship",
  full_time: "Full-time",
  intern_ppo: "Intern + PPO",
};

export const WORK_MODE_LABELS: Record<WorkMode, string> = {
  onsite: "On-site",
  hybrid: "Hybrid",
  remote: "Remote",
};

export const JOB_SOURCE_LABELS: Record<JobSource, string> = {
  linkedin: "LinkedIn",
  naukri: "Naukri",
  internshala: "Internshala",
  wellfound: "Wellfound",
  indeed: "Indeed",
  company_site: "Company site",
  campus_drive: "Campus drive",
  referral: "Referral",
  other: "Other",
};

export const COMP_TYPE_LABELS: Record<CompType, string> = {
  ctc_annual: "CTC (per year)",
  stipend_monthly: "Stipend (per month)",
  unpaid: "Unpaid",
  not_disclosed: "Not disclosed",
};

export const RESUME_MAX_BYTES = 5 * 1024 * 1024;
export const IST_TIMEZONE = "Asia/Kolkata";
