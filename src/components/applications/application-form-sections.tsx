"use client";

import { Controller, useFormContext, useWatch, type FieldPath } from "react-hook-form";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { SkillsInput } from "@/components/applications/skills-input";
import { StatusDot } from "@/components/applications/status-badge";
import { FormSection, SelectField, TextAreaField, TextField } from "@/components/applications/form-fields";
import {
  APPLICATION_STATUSES,
  COMP_TYPES,
  COMP_TYPE_LABELS,
  JOB_SOURCES,
  JOB_SOURCE_LABELS,
  JOB_TYPES,
  JOB_TYPE_LABELS,
  STATUS_META,
  WORK_MODES,
  WORK_MODE_LABELS,
} from "@/lib/constants";
import type { ApplicationFormValues } from "@/lib/validations/application";
import type { ResumeOption } from "@/server/queries/resumes";

type Name = FieldPath<ApplicationFormValues>;
const opts = <T extends string>(values: readonly T[], labels: Record<T, string>) =>
  values.map((v) => ({ value: v, label: labels[v] }));

/** Section helper: open if any field has a value (edit mode) and highlight errors. */
function useSectionState(names: Name[], initial: ApplicationFormValues) {
  const { formState } = useFormContext<ApplicationFormValues>();
  const hasValue = names.some((n) => {
    const v = initial[n as keyof ApplicationFormValues];
    return Array.isArray(v) ? v.length > 0 : Boolean(v) && v !== "not_disclosed";
  });
  const hasError = names.some((n) => n in formState.errors);
  return { defaultOpen: hasValue, hasError };
}

export function EssentialsSection() {
  return (
    <div className="grid gap-4 rounded-xl border bg-card p-4 sm:grid-cols-2">
      <TextField name="companyName" label="Company *" placeholder="Amazon" autoComplete="off" autoFocus />
      <TextField name="roleTitle" label="Role *" placeholder="SDE Intern" autoComplete="off" />
      <SelectField name="jobType" label="Job type *" options={opts(JOB_TYPES, JOB_TYPE_LABELS)} />
      <SelectField
        name="status"
        label="Status"
        options={APPLICATION_STATUSES.map((s) => ({
          value: s,
          label: (
            <span className="flex items-center gap-2">
              <StatusDot status={s} />
              {STATUS_META[s].label}
            </span>
          ),
        }))}
      />
      <TextField name="appliedOn" label="Applied on" type="date" />
      <SelectField name="source" label="Source" optional options={opts(JOB_SOURCES, JOB_SOURCE_LABELS)} />
      <TextField
        name="jobPostUrl"
        label="Job post link"
        type="url"
        inputMode="url"
        placeholder="linkedin.com/jobs/view/…"
        className="sm:col-span-2"
      />
    </div>
  );
}

export function DetailsSection({ initial }: { initial: ApplicationFormValues }) {
  const names: Name[] = ["workMode", "location", "applicationUrl", "jobRefId", "deadline", "followUpOn"];
  return (
    <FormSection title="Details" description="Location, portal link, deadlines" {...useSectionState(names, initial)}>
      <SelectField name="workMode" label="Work mode" optional options={opts(WORK_MODES, WORK_MODE_LABELS)} />
      <TextField name="location" label="Location" placeholder="Bengaluru" />
      <TextField name="applicationUrl" label="Application / portal link" type="url" inputMode="url" />
      <TextField name="jobRefId" label="Job ID / requisition" placeholder="REQ-12345" />
      <TextField name="deadline" label="Deadline" type="date" />
      <TextField name="followUpOn" label="Follow up on" type="date" />
    </FormSection>
  );
}

export function CompensationSection({ initial }: { initial: ApplicationFormValues }) {
  const { control } = useFormContext<ApplicationFormValues>();
  const [compType, jobType] = useWatch({ control, name: ["compType", "jobType"] });
  const names: Name[] = ["compType", "compMin", "compMax", "ppoCtc", "expMin", "expMax"];
  const paid = compType === "ctc_annual" || compType === "stipend_monthly";
  const unit = compType === "ctc_annual" ? "LPA" : "₹/month";

  return (
    <FormSection title="Pay & experience" description="CTC in LPA, stipend per month" {...useSectionState(names, initial)}>
      <SelectField name="compType" label="Pay type" options={opts(COMP_TYPES, COMP_TYPE_LABELS)} className="sm:col-span-2" />
      {paid && (
        <>
          <TextField name="compMin" label={`Min (${unit})`} inputMode="decimal" placeholder={compType === "ctc_annual" ? "8" : "20000"} />
          <TextField name="compMax" label={`Max (${unit})`} inputMode="decimal" placeholder={compType === "ctc_annual" ? "12" : "25000"} />
        </>
      )}
      {jobType === "intern_ppo" && (
        <TextField name="ppoCtc" label="PPO CTC (LPA)" inputMode="decimal" placeholder="12" className="sm:col-span-2" />
      )}
      <TextField name="expMin" label="Experience min (years)" inputMode="decimal" placeholder="0" description="0 and 0 = Fresher" />
      <TextField name="expMax" label="Experience max (years)" inputMode="decimal" placeholder="2" />
    </FormSection>
  );
}

export function SkillsResumeSection({ initial, resumes }: { initial: ApplicationFormValues; resumes: ResumeOption[] }) {
  const { control } = useFormContext<ApplicationFormValues>();
  const names: Name[] = ["skills", "resumeId"];
  return (
    <FormSection title="Skills & resume" description="What they want and which resume you sent" {...useSectionState(names, initial)}>
      <Controller
        control={control}
        name="skills"
        render={({ field, fieldState }) => (
          <Field data-invalid={!!fieldState.error} className="sm:col-span-2">
            <FieldLabel htmlFor="skills">Skills</FieldLabel>
            <SkillsInput id="skills" value={field.value} onChange={field.onChange} invalid={!!fieldState.error} />
            <FieldDescription>Press Enter or comma after each skill.</FieldDescription>
            <FieldError errors={[fieldState.error]} />
          </Field>
        )}
      />
      {resumes.length > 0 ? (
        <SelectField
          name="resumeId"
          label="Resume used"
          optional
          options={resumes.map((r) => ({ value: r.id, label: r.is_default ? `${r.label} (default)` : r.label }))}
          className="sm:col-span-2"
        />
      ) : (
        <p className="text-sm text-muted-foreground sm:col-span-2">Upload a resume in the Resumes page to link it here.</p>
      )}
    </FormSection>
  );
}

export function ContactSection({ initial }: { initial: ApplicationFormValues }) {
  const names: Name[] = ["portalEmail", "referralName", "referralContact"];
  return (
    <FormSection title="Portal & referral" {...useSectionState(names, initial)}>
      <TextField
        name="portalEmail"
        label="Email used on portal"
        type="email"
        inputMode="email"
        description="Never store passwords here."
        className="sm:col-span-2"
      />
      <TextField name="referralName" label="Referred by" />
      <TextField name="referralContact" label="Referrer contact" placeholder="Email, phone or LinkedIn" />
    </FormSection>
  );
}

export function CampusSection({ initial }: { initial: ApplicationFormValues }) {
  const names: Name[] = ["cgpaCutoff", "backlogsAllowed", "eligibleBranches", "bondDetails"];
  return (
    <FormSection title="Campus drive" description="CGPA cutoff, branches, bond" {...useSectionState(names, initial)}>
      <TextField name="cgpaCutoff" label="CGPA cutoff" inputMode="decimal" placeholder="7.0" />
      <TextField name="backlogsAllowed" label="Backlogs allowed" inputMode="numeric" placeholder="0" />
      <TextField name="eligibleBranches" label="Eligible branches" placeholder="CSE, IT, ECE" className="sm:col-span-2" />
      <TextField name="bondDetails" label="Bond details" placeholder="2 years, ₹2L" className="sm:col-span-2" />
    </FormSection>
  );
}

export function NotesSection({ initial }: { initial: ApplicationFormValues }) {
  const names: Name[] = ["notes", "jdText"];
  return (
    <FormSection title="Notes & job description" {...useSectionState(names, initial)}>
      <TextAreaField name="notes" label="Notes" rows={4} className="sm:col-span-2" />
      <TextAreaField name="jdText" label="Job description" rows={6} placeholder="Paste the JD here" className="sm:col-span-2" />
    </FormSection>
  );
}
