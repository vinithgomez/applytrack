import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ApplicationForm } from "@/components/applications/application-form";
import { PageHeader } from "@/components/layout/page-header";
import { applicationToFormValues, idSchema } from "@/lib/validations/application";
import { getApplication } from "@/server/queries/applications";
import { listResumeOptions } from "@/server/queries/resumes";

export async function generateMetadata({ params }: PageProps<"/applications/[id]/edit">): Promise<Metadata> {
  const { id } = await params;
  const app = idSchema.safeParse(id).success ? await getApplication(id) : null;
  return { title: app ? `Edit ${app.company_name}` : "Edit application" };
}

export default async function EditApplicationPage({ params }: PageProps<"/applications/[id]/edit">) {
  const { id } = await params;
  if (!idSchema.safeParse(id).success) notFound();
  const [application, resumes] = await Promise.all([getApplication(id), listResumeOptions()]);
  if (!application) notFound();

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <PageHeader title="Edit application" description={`${application.company_name} · ${application.role_title}`} />
      <ApplicationForm applicationId={application.id} defaultValues={applicationToFormValues(application)} resumes={resumes} />
    </div>
  );
}
