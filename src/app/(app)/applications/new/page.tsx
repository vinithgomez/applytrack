import type { Metadata } from "next";
import { ApplicationForm } from "@/components/applications/application-form";
import { PageHeader } from "@/components/layout/page-header";
import { emptyApplicationValues } from "@/lib/validations/application";
import { listResumeOptions } from "@/server/queries/resumes";

export const metadata: Metadata = { title: "Add application" };

export default async function NewApplicationPage() {
  const resumes = await listResumeOptions();
  const defaultResume = resumes.find((r) => r.is_default)?.id ?? "";

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <PageHeader title="Add application" description="Only company, role and job type are required." />
      <ApplicationForm defaultValues={emptyApplicationValues(defaultResume)} resumes={resumes} />
    </div>
  );
}
