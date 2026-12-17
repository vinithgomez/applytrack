import type { ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ExternalLink } from "@/components/applications/external-link";
import { COMP_TYPE_LABELS, JOB_SOURCE_LABELS, JOB_TYPE_LABELS, WORK_MODE_LABELS } from "@/lib/constants";
import { formatComp, formatDate, formatExperience, formatLpa, formatRelativeDay } from "@/lib/format";
import type { Database } from "@/types/database";

type Application = Database["public"]["Tables"]["applications"]["Row"];

function Item({ label, children, wide }: { label: string; children: ReactNode; wide?: boolean }) {
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-sm break-words">{children}</dd>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="grid gap-4 sm:grid-cols-2">{children}</dl>
      </CardContent>
    </Card>
  );
}

const dateWithRelative = (iso: string | null) =>
  iso ? (
    <>
      {formatDate(iso)} <span className="text-muted-foreground">({formatRelativeDay(iso)})</span>
    </>
  ) : (
    "—"
  );

export function OverviewSection({ a }: { a: Application }) {
  return (
    <Section title="Overview">
      <Item label="Job type">{JOB_TYPE_LABELS[a.job_type]}</Item>
      <Item label="Work mode">{a.work_mode ? WORK_MODE_LABELS[a.work_mode] : "—"}</Item>
      <Item label="Location">{a.location ?? "—"}</Item>
      <Item label="Source">{a.source ? JOB_SOURCE_LABELS[a.source] : "—"}</Item>
      <Item label="Applied on">{formatDate(a.applied_on)}</Item>
      <Item label="Deadline">{dateWithRelative(a.deadline)}</Item>
      <Item label="Follow up on">{dateWithRelative(a.follow_up_on)}</Item>
      <Item label="Experience">{formatExperience(a.exp_min_years, a.exp_max_years)}</Item>
      <Item label={a.comp_type === "not_disclosed" ? "Pay" : COMP_TYPE_LABELS[a.comp_type]}>{formatComp(a)}</Item>
      {a.job_type === "intern_ppo" && <Item label="PPO CTC">{formatLpa(a.ppo_ctc)}</Item>}
    </Section>
  );
}

export function LinksSection({ a }: { a: Application }) {
  return (
    <Section title="Links">
      <Item label="Job post">
        <ExternalLink href={a.job_post_url} />
      </Item>
      <Item label="Application portal">
        <ExternalLink href={a.application_url} />
      </Item>
      <Item label="Job ID">{a.job_ref_id ?? "—"}</Item>
      <Item label="Email used on portal">{a.portal_email ?? "—"}</Item>
      {(a.referral_name || a.referral_contact) && (
        <Item label="Referral" wide>
          {[a.referral_name, a.referral_contact].filter(Boolean).join(" · ")}
        </Item>
      )}
    </Section>
  );
}

export function SkillsSection({ skills }: { skills: string[] }) {
  if (skills.length === 0) return null;
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Skills</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-1.5">
        {skills.map((s) => (
          <span key={s} className="rounded-md bg-secondary px-2 py-0.5 text-xs font-medium">
            {s}
          </span>
        ))}
      </CardContent>
    </Card>
  );
}

export function CampusSection({ a }: { a: Application }) {
  const has = a.cgpa_cutoff != null || a.backlogs_allowed != null || a.eligible_branches?.length || a.bond_details;
  if (!has) return null;
  return (
    <Section title="Campus drive">
      <Item label="CGPA cutoff">{a.cgpa_cutoff ?? "—"}</Item>
      <Item label="Backlogs allowed">{a.backlogs_allowed ?? "—"}</Item>
      <Item label="Eligible branches" wide>
        {a.eligible_branches?.join(", ") || "—"}
      </Item>
      <Item label="Bond" wide>
        {a.bond_details ?? "—"}
      </Item>
    </Section>
  );
}

export function NotesSection({ a }: { a: Application }) {
  if (!a.notes && !a.jd_text) return null;
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Notes</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {a.notes && <p className="text-sm whitespace-pre-wrap">{a.notes}</p>}
        {a.jd_text && (
          <details className="group rounded-lg border p-3">
            <summary className="cursor-pointer text-sm font-medium">Job description</summary>
            <p className="mt-3 max-h-96 overflow-y-auto text-sm whitespace-pre-wrap text-muted-foreground">{a.jd_text}</p>
          </details>
        )}
      </CardContent>
    </Card>
  );
}
