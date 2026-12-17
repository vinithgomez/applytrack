"use client";

import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { resumeFormSchema } from "@/lib/validations/resume";
import { updateResume } from "@/server/actions/resumes";

const editSchema = resumeFormSchema.pick({ label: true, notes: true });

export function EditResumeDialog({
  resume,
  open,
  onOpenChange,
}: {
  resume: { id: string; label: string; notes: string | null };
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [pending, startTransition] = useTransition();
  const form = useForm({
    resolver: zodResolver(editSchema),
    values: { label: resume.label, notes: resume.notes ?? "" },
  });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit((values) =>
    startTransition(async () => {
      const result = await updateResume({ id: resume.id, ...values });
      if (!result.ok) return void toast.error(result.error);
      toast.success("Resume updated");
      onOpenChange(false);
    }),
  );

  return (
    <Dialog open={open} onOpenChange={(next) => !pending && onOpenChange(next)}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={onSubmit} noValidate>
          <DialogHeader>
            <DialogTitle>Edit resume</DialogTitle>
          </DialogHeader>
          <FieldGroup className="py-5">
            <Field data-invalid={!!errors.label}>
              <FieldLabel htmlFor={`label-${resume.id}`}>Label</FieldLabel>
              <Input id={`label-${resume.id}`} aria-invalid={!!errors.label} {...form.register("label")} />
              <FieldError errors={[errors.label]} />
            </Field>
            <Field data-invalid={!!errors.notes}>
              <FieldLabel htmlFor={`notes-${resume.id}`}>Notes</FieldLabel>
              <Textarea id={`notes-${resume.id}`} rows={3} {...form.register("notes")} />
              <FieldError errors={[errors.notes]} />
            </Field>
          </FieldGroup>
          <DialogFooter>
            <Button type="submit" disabled={pending}>
              {pending && <Loader2 className="animate-spin" />}
              Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
