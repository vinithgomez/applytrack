import type { Metadata } from "next";
import { FileText, Upload } from "lucide-react";
import { EmptyState } from "@/components/layout/empty-state";
import { PageHeader } from "@/components/layout/page-header";
import { ResumeCard, ResumeLinkHint } from "@/components/resumes/resume-card";
import { UploadResumeDialog } from "@/components/resumes/upload-resume-dialog";
import { Button } from "@/components/ui/button";
import { listResumes } from "@/server/queries/resumes";

export const metadata: Metadata = { title: "Resumes" };

export default async function ResumesPage() {
  const resumes = await listResumes();
  const isFirst = resumes.length === 0;
  const uploadButton = (label: string) => (
    <UploadResumeDialog
      isFirst={isFirst}
      trigger={
        <Button>
          <Upload /> {label}
        </Button>
      }
    />
  );

  return (
    <>
      <PageHeader
        title="Resumes"
        description="Keep every version of your resume and track which one you used for each application."
        actions={!isFirst && uploadButton("Upload")}
      />
      {isFirst ? (
        <EmptyState
          icon={FileText}
          title="No resumes yet"
          description="Upload your resume as a PDF (up to 5 MB). Add versions like “SDE v3” or “ML-focused” to see which works best."
          action={uploadButton("Upload your first resume")}
        />
      ) : (
        <>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {resumes.map((r) => (
              <ResumeCard key={r.id} resume={r} />
            ))}
          </ul>
          <ResumeLinkHint />
        </>
      )}
    </>
  );
}
