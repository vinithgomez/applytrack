"use client";

import { useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  CampusSection,
  CompensationSection,
  ContactSection,
  DetailsSection,
  EssentialsSection,
  NotesSection,
  SkillsResumeSection,
} from "@/components/applications/application-form-sections";
import { applicationSchema, type ApplicationFormValues } from "@/lib/validations/application";
import { createApplication, updateApplication } from "@/server/actions/applications";
import type { ResumeOption } from "@/server/queries/resumes";

type Props = {
  /** Present when editing an existing application. */
  applicationId?: string;
  defaultValues: ApplicationFormValues;
  resumes: ResumeOption[];
};

export function ApplicationForm({ applicationId, defaultValues, resumes }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const form = useForm({ resolver: zodResolver(applicationSchema), defaultValues, mode: "onTouched" });
  const isEdit = Boolean(applicationId);

  const onSubmit = form.handleSubmit(
    (_data, event) => {
      // Which button was clicked: "Save & add another" carries data-another.
      const submitter = (event?.nativeEvent as SubmitEvent | undefined)?.submitter;
      const addAnother = submitter?.dataset.another === "true";
      startTransition(async () => {
        // Send the raw values: the server validates and converts them with the same schema.
        const values = form.getValues();
        const result = isEdit ? await updateApplication(applicationId, values) : await createApplication(values);
        if (!result.ok) {
          toast.error(result.error);
          return;
        }
        if (!isEdit && addAnother) {
          toast.success(`Added ${values.companyName}`);
          form.reset({ ...defaultValues, status: values.status, source: values.source, resumeId: values.resumeId });
          form.setFocus("companyName");
          return;
        }
        toast.success(isEdit ? "Changes saved" : `Added ${values.companyName}`);
        router.push(`/applications/${result.data.id}`);
      });
    },
    () => toast.error("Please fix the highlighted fields."),
  );

  return (
    <FormProvider {...form}>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <EssentialsSection />
        <DetailsSection initial={defaultValues} />
        <CompensationSection initial={defaultValues} />
        <SkillsResumeSection initial={defaultValues} resumes={resumes} />
        <ContactSection initial={defaultValues} />
        <CampusSection initial={defaultValues} />
        <NotesSection initial={defaultValues} />

        <div className="sticky bottom-16 z-10 -mx-4 flex flex-wrap items-center justify-end gap-2 border-t bg-background/95 px-4 py-3 backdrop-blur md:bottom-0 md:mx-0 md:rounded-xl md:border">
          <Button type="button" variant="ghost" asChild className="max-sm:hidden">
            <Link href={isEdit ? `/applications/${applicationId}` : "/applications"}>Cancel</Link>
          </Button>
          {!isEdit && (
            <Button type="submit" variant="outline" disabled={pending} data-another="true">
              Save & add another
            </Button>
          )}
          <Button type="submit" disabled={pending}>
            {pending && <Loader2 className="animate-spin" />}
            {isEdit ? "Save changes" : "Save application"}
          </Button>
        </div>
      </form>
    </FormProvider>
  );
}
