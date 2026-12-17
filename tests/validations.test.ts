import { describe, expect, it } from "vitest";
import { applicationSchema, emptyApplicationValues, type ApplicationFormValues } from "@/lib/validations/application";
import { loginSchema, signupSchema } from "@/lib/validations/auth";
import { profileSchema } from "@/lib/validations/profile";
import {
  createResumeSchema,
  hasPdfSignature,
  labelFromFileName,
  resumeFileSchema,
} from "@/lib/validations/resume";

const base = (overrides: Partial<ApplicationFormValues> = {}): ApplicationFormValues => ({
  ...emptyApplicationValues(""),
  companyName: "Amazon",
  roleTitle: "SDE Intern",
  ...overrides,
});

const issues = (r: { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } }) =>
  Object.fromEntries((r.error?.issues ?? []).map((i) => [i.path.join("."), i.message]));

describe("applicationSchema", () => {
  it("turns a minimal form into a DB row", () => {
    const r = applicationSchema.safeParse(base());
    expect(r.success).toBe(true);
    expect(r.data).toMatchObject({
      company_name: "Amazon",
      role_title: "SDE Intern",
      job_type: "internship",
      status: "applied",
      comp_type: "not_disclosed",
      comp_min: null,
      job_post_url: null,
      skills: [],
      resume_id: null,
    });
  });

  it("requires company and role", () => {
    const r = applicationSchema.safeParse(base({ companyName: "  ", roleTitle: "" }));
    expect(issues(r)).toMatchObject({ companyName: "Company is required", roleTitle: "Role is required" });
  });

  it("stores CTC in rupees from LPA input", () => {
    const r = applicationSchema.safeParse(base({ compType: "ctc_annual", compMin: "8", compMax: "12.5" }));
    expect(r.data).toMatchObject({ comp_min: 800_000, comp_max: 1_250_000 });
  });

  it("keeps stipends as rupees per month", () => {
    const r = applicationSchema.safeParse(base({ compType: "stipend_monthly", compMin: "25000", compMax: "" }));
    expect(r.data).toMatchObject({ comp_min: 25_000, comp_max: null });
  });

  it("drops amounts when pay is not disclosed or unpaid", () => {
    const r = applicationSchema.safeParse(base({ compType: "unpaid", compMin: "10000" }));
    expect(r.data).toMatchObject({ comp_type: "unpaid", comp_min: null, comp_max: null });
  });

  it("rejects CTC entered in rupees instead of LPA", () => {
    const r = applicationSchema.safeParse(base({ compType: "ctc_annual", compMin: "1200000" }));
    expect(issues(r).compMin).toBe("Enter CTC in LPA, e.g. 12");
  });

  it("rejects min greater than max", () => {
    const r = applicationSchema.safeParse(
      base({ expMin: "3", expMax: "1", compType: "stipend_monthly", compMin: "30000", compMax: "20000" }),
    );
    expect(issues(r)).toMatchObject({ expMax: "Max must be ≥ min", compMax: "Max must be ≥ min" });
  });

  it("keeps PPO CTC only for Intern + PPO", () => {
    expect(applicationSchema.parse(base({ jobType: "intern_ppo", ppoCtc: "52" })).ppo_ctc).toBe(5_200_000);
    expect(applicationSchema.parse(base({ jobType: "internship", ppoCtc: "52" })).ppo_ctc).toBeNull();
  });

  it("adds https:// to bare links and rejects other schemes", () => {
    expect(applicationSchema.parse(base({ jobPostUrl: "careers.example.org/1" })).job_post_url).toBe(
      "https://careers.example.org/1",
    );
    expect(issues(applicationSchema.safeParse(base({ jobPostUrl: "javascript:alert(1)" }))).jobPostUrl).toBe(
      "Enter a valid http(s) link",
    );
  });

  it("normalizes skills and branches", () => {
    const r = applicationSchema.parse(base({ skills: ["React", " react ", "SQL"], eligibleBranches: "CSE, IT, ,ECE" }));
    expect(r.skills).toEqual(["react", "sql"]);
    expect(r.eligible_branches).toEqual(["CSE", "IT", "ECE"]);
  });

  it("validates campus fields and email", () => {
    const r = applicationSchema.safeParse(base({ cgpaCutoff: "11", backlogsAllowed: "1.5", portalEmail: "nope" }));
    expect(issues(r)).toMatchObject({
      cgpaCutoff: "CGPA must be 0–10",
      backlogsAllowed: "Enter a whole number",
      portalEmail: "Enter a valid email",
    });
    expect(applicationSchema.parse(base({ portalEmail: " Me@Gmail.com " })).portal_email).toBe("me@gmail.com");
  });

  it("rejects invalid dates and enum values", () => {
    expect(issues(applicationSchema.safeParse(base({ deadline: "18/12/2026" }))).deadline).toBe("Enter a valid date");
    expect(applicationSchema.safeParse({ ...base(), status: "hired" }).success).toBe(false);
  });

  it("never passes user_id through", () => {
    const r = applicationSchema.parse({ ...base(), user_id: "00000000-0000-4000-8000-000000000000" });
    expect(r).not.toHaveProperty("user_id");
  });
});

describe("auth schemas", () => {
  it("normalizes email and checks password length", () => {
    expect(loginSchema.parse({ email: " Asha@Gmail.COM ", password: "x" }).email).toBe("asha@gmail.com");
    const r = signupSchema.safeParse({ fullName: "A", email: "bad", password: "short" });
    expect(issues(r)).toMatchObject({
      fullName: "Enter your name",
      email: "Enter a valid email address",
      password: "Use at least 8 characters",
    });
  });
});

describe("profileSchema", () => {
  it("maps empty optional fields to null", () => {
    expect(profileSchema.parse({ fullName: "Asha Verma", college: "", graduationYear: "" })).toEqual({
      full_name: "Asha Verma",
      college: null,
      graduation_year: null,
    });
    expect(profileSchema.parse({ fullName: "Asha", college: "IIT", graduationYear: "2027" }).graduation_year).toBe(2027);
    expect(profileSchema.safeParse({ fullName: "Asha", college: "", graduationYear: "27" }).success).toBe(false);
  });
});

describe("resume schemas", () => {
  it("accepts PDFs up to 5 MB only", () => {
    const ok = { fileName: "cv.pdf", fileSize: 1024, contentType: "application/pdf" };
    expect(resumeFileSchema.safeParse(ok).success).toBe(true);
    expect(issues(resumeFileSchema.safeParse({ ...ok, fileSize: 5 * 1024 * 1024 + 1 })).fileSize).toBe(
      "PDFs must be 5 MB or smaller",
    );
    expect(issues(resumeFileSchema.safeParse({ ...ok, contentType: "image/png" })).contentType).toBe(
      "Only PDF files are allowed",
    );
    expect(resumeFileSchema.safeParse({ ...ok, fileSize: 0 }).success).toBe(false);
  });

  it("requires a label and a uuid", () => {
    const r = createResumeSchema.safeParse({ id: "x", label: " ", fileName: "a.pdf", notes: "", isDefault: false });
    expect(Object.keys(issues(r))).toEqual(expect.arrayContaining(["id", "label"]));
  });

  it("detects the PDF signature", () => {
    expect(hasPdfSignature(new TextEncoder().encode("%PDF-1.7"))).toBe(true);
    expect(hasPdfSignature(new TextEncoder().encode("hello"))).toBe(false);
    expect(hasPdfSignature(new Uint8Array())).toBe(false);
  });

  it("suggests a label from the file name", () => {
    expect(labelFromFileName("SDE_Resume-v3.PDF")).toBe("SDE Resume v3");
  });
});
