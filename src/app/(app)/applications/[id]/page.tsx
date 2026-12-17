import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ApplicationActions } from "@/components/applications/application-actions";
import { StatusBadge } from "@/components/applications/status-badge";
import { PageHeader } from "@/components/layout/page-header";
import { idSchema } from "@/lib/validations/application";
import { getApplication } from "@/server/queries/applications";

export async function generateMetadata({ params }: PageProps<"/applications/[id]">): Promise<Metadata> {
  const { id } = await params;
  const app = idSchema.safeParse(id).success ? await getApplication(id) : null;
  return { title: app ? `${app.company_name} · ${app.role_title}` : "Application" };
}

export default async function ApplicationPage({ params }: PageProps<"/applications/[id]">) {
  const { id } = await params;
  if (!idSchema.safeParse(id).success) notFound();
  const app = await getApplication(id);
  if (!app) notFound();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={app.company_name}
        description={app.role_title}
        actions={
          <ApplicationActions id={app.id} company={app.company_name} archived={app.archived} afterDeleteHref="/applications" />
        }
      />
      <StatusBadge status={app.status} />
    </div>
  );
}
