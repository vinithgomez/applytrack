"use client";

import { useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FileText, Loader2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { RESUME_MAX_BYTES } from "@/lib/constants";
import { formatBytes } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";
import {
  hasPdfSignature,
  labelFromFileName,
  resumeFileSchema,
  resumeFormSchema,
  type ResumeFormValues,
} from "@/lib/validations/resume";
import { createResume, prepareResumeUpload } from "@/server/actions/resumes";

async function checkFile(file: File): Promise<string | null> {
  const parsed = resumeFileSchema.safeParse({ fileName: file.name, fileSize: file.size, contentType: file.type });
  if (!parsed.success) return parsed.error.issues[0]?.message ?? "Invalid file";
  const head = new Uint8Array(await file.slice(0, 5).arrayBuffer());
  if (!hasPdfSignature(head)) return "This file isn't a valid PDF";
  return null;
}

export function UploadResumeDialog({ isFirst, trigger }: { isFirst: boolean; trigger: ReactNode }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const form = useForm<ResumeFormValues>({
    resolver: zodResolver(resumeFormSchema),
    defaultValues: { label: "", notes: "", isDefault: isFirst },
  });
  const { errors } = form.formState;

  const reset = () => {
    form.reset({ label: "", notes: "", isDefault: isFirst });
    setFile(null);
    setFileError(null);
  };

  const pickFile = async (picked: File | undefined) => {
    setFile(null);
    if (!picked) return;
    const problem = await checkFile(picked);
    setFileError(problem);
    if (problem) return;
    setFile(picked);
    if (!form.getValues("label")) form.setValue("label", labelFromFileName(picked.name), { shouldValidate: true });
  };

  const onSubmit = form.handleSubmit((values) => {
    if (!file) {
      setFileError("Choose a PDF to upload");
      return;
    }
    startTransition(async () => {
      try {
        const prep = await prepareResumeUpload({ fileName: file.name, fileSize: file.size, contentType: file.type });
        if (!prep.ok) return void toast.error(prep.error);

        const supabase = createClient();
        const { error } = await supabase.storage
          .from("resumes")
          .uploadToSignedUrl(prep.data.path, prep.data.token, file, { contentType: "application/pdf" });
        if (error) return void toast.error("Upload failed. Check your connection and try again.");

        const result = await createResume({ id: prep.data.id, fileName: file.name, ...values });
        if (!result.ok) return void toast.error(result.error);
        toast.success(`Uploaded "${values.label.trim()}"`);
        setOpen(false);
        reset();
        router.refresh();
      } catch {
        toast.error("Upload failed. Check your connection and try again.");
      }
    });
  });

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (pending) return;
        setOpen(next);
        if (!next) reset();
      }}
    >
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={onSubmit} noValidate>
          <DialogHeader>
            <DialogTitle>Upload resume</DialogTitle>
            <DialogDescription>PDF only, up to {formatBytes(RESUME_MAX_BYTES)}. Only you can see it.</DialogDescription>
          </DialogHeader>
          <FieldGroup className="py-5">
            <Field data-invalid={!!fileError}>
              <FieldLabel htmlFor="resume-file">PDF file</FieldLabel>
              <label
                htmlFor="resume-file"
                className="flex cursor-pointer items-center gap-3 rounded-lg border border-dashed p-4 text-sm transition-colors hover:bg-muted/50 has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
              >
                {file ? <FileText className="size-5 shrink-0 text-primary" /> : <Upload className="size-5 shrink-0 text-muted-foreground" />}
                <span className="min-w-0">
                  <span className="block truncate font-medium">{file ? file.name : "Choose a PDF"}</span>
                  <span className="text-xs text-muted-foreground">{file ? formatBytes(file.size) : "Tap to browse"}</span>
                </span>
              </label>
              <input
                id="resume-file"
                type="file"
                accept="application/pdf,.pdf"
                className="sr-only"
                aria-invalid={!!fileError}
                onChange={(e) => void pickFile(e.target.files?.[0])}
              />
              {fileError && <FieldError>{fileError}</FieldError>}
            </Field>
            <Field data-invalid={!!errors.label}>
              <FieldLabel htmlFor="resume-label">Label</FieldLabel>
              <Input id="resume-label" placeholder="SDE v3" aria-invalid={!!errors.label} {...form.register("label")} />
              <FieldError errors={[errors.label]} />
            </Field>
            <Field data-invalid={!!errors.notes}>
              <FieldLabel htmlFor="resume-notes">Notes</FieldLabel>
              <Textarea id="resume-notes" rows={2} placeholder="What's different in this version?" {...form.register("notes")} />
              <FieldError errors={[errors.notes]} />
            </Field>
            <Field orientation="horizontal">
              <Controller
                control={form.control}
                name="isDefault"
                render={({ field }) => (
                  <Switch id="resume-default" checked={field.value} onCheckedChange={field.onChange} disabled={isFirst} />
                )}
              />
              <FieldLabel htmlFor="resume-default" className="font-normal">
                Use as default for new applications
              </FieldLabel>
            </Field>
            {isFirst && <FieldDescription>Your first resume becomes the default.</FieldDescription>}
          </FieldGroup>
          <DialogFooter>
            <Button type="submit" disabled={pending}>
              {pending && <Loader2 className="animate-spin" />}
              {pending ? "Uploading…" : "Upload"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
