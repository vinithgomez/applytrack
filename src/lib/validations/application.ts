import { z } from "zod";
import {
  APPLICATION_STATUSES,
  COMP_TYPES,
  JOB_SOURCES,
  JOB_TYPES,
  WORK_MODES,
} from "@/lib/constants";
import { isHttpUrl, lakhsToRupees, normalizeSkills, rupeesToLakhs, todayIso } from "@/lib/format";
import type { Database } from "@/types/database";

type ApplicationRow = Database["public"]["Tables"]["applications"]["Row"];

// ---------------------------------------------------------------------------
// Field helpers. Form fields are strings; the schema converts them to DB values.
// ---------------------------------------------------------------------------
const text = (max: number, label = "This") =>
  z.string().trim().max(max, `${label} is too long`).transform((v) => v || null);

const requiredText = (max: number, message: string) =>
  z.string().trim().min(1, message).max(max, "Too long");

/** Optional URL. Adds https:// when the scheme is missing; only http(s) is accepted. */
const url = z
  .string()
  .trim()
  .max(2000, "Link is too long")
  .transform((v) => (v && !/^[a-z][a-z0-9+.-]*:/i.test(v) ? `https://${v}` : v))
  .refine((v) => v === "" || isHttpUrl(v), "Enter a valid http(s) link")
  .transform((v) => v || null);

const date = z
  .string()
  .trim()
  .refine((v) => v === "" || (/^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v))), "Enter a valid date")
  .transform((v) => v || null);

const decimal = (opts: { min: number; max: number; message: string; integer?: boolean }) =>
  z
    .string()
    .trim()
    .refine((v) => {
      if (v === "") return true;
      if (!/^\d+(\.\d+)?$/.test(v)) return false;
      const n = Number(v);
      return n >= opts.min && n <= opts.max && (!opts.integer || Number.isInteger(n));
    }, opts.message)
    .transform((v) => (v === "" ? null : Number(v)));

const optionalEnum = <T extends string>(values: readonly [T, ...T[]]) =>
  z.union([z.enum(values), z.literal("")]).transform((v) => (v === "" ? null : v));

const email = z
  .string()
  .trim()
  .toLowerCase()
  .refine((v) => v === "" || z.email().safeParse(v).success, "Enter a valid email")
  .transform((v) => v || null);

// ---------------------------------------------------------------------------
// Schema
// ---------------------------------------------------------------------------
export const applicationSchema = z
  .object({
    companyName: requiredText(120, "Company is required"),
    roleTitle: requiredText(150, "Role is required"),
    jobType: z.enum(JOB_TYPES, "Choose a job type"),
    status: z.enum(APPLICATION_STATUSES),
    source: optionalEnum(JOB_SOURCES),
    workMode: optionalEnum(WORK_MODES),
    location: text(120, "Location"),

    jobPostUrl: url,
    applicationUrl: url,
    jobRefId: text(100, "Job ID"),

    appliedOn: date,
    deadline: date,
    followUpOn: date,

    expMin: decimal({ min: 0, max: 50, message: "Years must be 0–50" }),
    expMax: decimal({ min: 0, max: 50, message: "Years must be 0–50" }),

    compType: z.enum(COMP_TYPES),
    /** CTC in LPA, or stipend in ₹/month, depending on compType. */
    compMin: decimal({ min: 0, max: 10_000_000, message: "Enter a valid amount" }),
    compMax: decimal({ min: 0, max: 10_000_000, message: "Enter a valid amount" }),
    /** PPO CTC in LPA (intern_ppo only). */
    ppoCtc: decimal({ min: 0, max: 1000, message: "Enter CTC in LPA, e.g. 12" }),

    skills: z.array(z.string().max(40, "Skill is too long")).max(40, "At most 40 skills"),
    resumeId: z.union([z.uuid(), z.literal("")]).transform((v) => v || null),

    portalEmail: email,
    referralName: text(100, "Name"),
    referralContact: text(150, "Contact"),

    cgpaCutoff: decimal({ min: 0, max: 10, message: "CGPA must be 0–10" }),
    backlogsAllowed: decimal({ min: 0, max: 50, integer: true, message: "Enter a whole number" }),
    eligibleBranches: z.string().max(500, "Too long"),
    bondDetails: text(500, "Bond details"),

    notes: text(5000, "Notes"),
    jdText: text(20000, "Job description"),
  })
  .superRefine((v, ctx) => {
    if (v.expMin != null && v.expMax != null && v.expMin > v.expMax) {
      ctx.addIssue({ code: "custom", path: ["expMax"], message: "Max must be ≥ min" });
    }
    const paid = v.compType === "ctc_annual" || v.compType === "stipend_monthly";
    if (paid && v.compMin != null && v.compMax != null && v.compMin > v.compMax) {
      ctx.addIssue({ code: "custom", path: ["compMax"], message: "Max must be ≥ min" });
    }
    if (v.compType === "ctc_annual") {
      for (const key of ["compMin", "compMax"] as const) {
        if (v[key] != null && v[key] > 1000) {
          ctx.addIssue({ code: "custom", path: [key], message: "Enter CTC in LPA, e.g. 12" });
        }
      }
    }
  })
  .transform((v) => {
    const toRupees = (n: number | null) =>
      n == null ? null : v.compType === "ctc_annual" ? lakhsToRupees(n) : Math.round(n);
    const paid = v.compType === "ctc_annual" || v.compType === "stipend_monthly";
    const branches = v.eligibleBranches
      .split(",")
      .map((b) => b.trim())
      .filter(Boolean);

    return {
      company_name: v.companyName,
      role_title: v.roleTitle,
      job_type: v.jobType,
      status: v.status,
      source: v.source,
      work_mode: v.workMode,
      location: v.location,
      job_post_url: v.jobPostUrl,
      application_url: v.applicationUrl,
      job_ref_id: v.jobRefId,
      applied_on: v.appliedOn,
      deadline: v.deadline,
      follow_up_on: v.followUpOn,
      exp_min_years: v.expMin,
      exp_max_years: v.expMax,
      comp_type: v.compType,
      comp_min: paid ? toRupees(v.compMin) : null,
      comp_max: paid ? toRupees(v.compMax) : null,
      ppo_ctc: v.jobType === "intern_ppo" && v.ppoCtc != null ? lakhsToRupees(v.ppoCtc) : null,
      currency: "INR",
      skills: normalizeSkills(v.skills),
      resume_id: v.resumeId,
      portal_email: v.portalEmail,
      referral_name: v.referralName,
      referral_contact: v.referralContact,
      cgpa_cutoff: v.cgpaCutoff,
      backlogs_allowed: v.backlogsAllowed,
      eligible_branches: branches.length ? [...new Set(branches)] : null,
      bond_details: v.bondDetails,
      notes: v.notes,
      jd_text: v.jdText,
    };
  });

export type ApplicationFormValues = z.input<typeof applicationSchema>;
export type ApplicationWrite = z.output<typeof applicationSchema>;

export const statusSchema = z.enum(APPLICATION_STATUSES);
export const idSchema = z.uuid();

/** Blank form for a new application. */
export function emptyApplicationValues(defaultResumeId = ""): ApplicationFormValues {
  return {
    companyName: "",
    roleTitle: "",
    jobType: "internship",
    status: "applied",
    source: "",
    workMode: "",
    location: "",
    jobPostUrl: "",
    applicationUrl: "",
    jobRefId: "",
    appliedOn: todayIso(),
    deadline: "",
    followUpOn: "",
    expMin: "",
    expMax: "",
    compType: "not_disclosed",
    compMin: "",
    compMax: "",
    ppoCtc: "",
    skills: [],
    resumeId: defaultResumeId,
    portalEmail: "",
    referralName: "",
    referralContact: "",
    cgpaCutoff: "",
    backlogsAllowed: "",
    eligibleBranches: "",
    bondDetails: "",
    notes: "",
    jdText: "",
  };
}

const str = (n: number | null | undefined) => (n == null ? "" : String(n));

/** Existing row → form values (inverse of the schema transform). */
export function applicationToFormValues(a: ApplicationRow): ApplicationFormValues {
  const comp = (n: number | null) =>
    n == null ? "" : a.comp_type === "ctc_annual" ? String(rupeesToLakhs(n)) : String(n);
  return {
    companyName: a.company_name,
    roleTitle: a.role_title,
    jobType: a.job_type,
    status: a.status,
    source: a.source ?? "",
    workMode: a.work_mode ?? "",
    location: a.location ?? "",
    jobPostUrl: a.job_post_url ?? "",
    applicationUrl: a.application_url ?? "",
    jobRefId: a.job_ref_id ?? "",
    appliedOn: a.applied_on ?? "",
    deadline: a.deadline ?? "",
    followUpOn: a.follow_up_on ?? "",
    expMin: str(a.exp_min_years),
    expMax: str(a.exp_max_years),
    compType: a.comp_type,
    compMin: comp(a.comp_min),
    compMax: comp(a.comp_max),
    ppoCtc: a.ppo_ctc == null ? "" : String(rupeesToLakhs(a.ppo_ctc)),
    skills: a.skills,
    resumeId: a.resume_id ?? "",
    portalEmail: a.portal_email ?? "",
    referralName: a.referral_name ?? "",
    referralContact: a.referral_contact ?? "",
    cgpaCutoff: str(a.cgpa_cutoff),
    backlogsAllowed: str(a.backlogs_allowed),
    eligibleBranches: (a.eligible_branches ?? []).join(", "),
    bondDetails: a.bond_details ?? "",
    notes: a.notes ?? "",
    jdText: a.jd_text ?? "",
  };
}
