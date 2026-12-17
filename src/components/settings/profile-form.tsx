"use client";

import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { profileSchema, type ProfileFormValues } from "@/lib/validations/profile";
import { updateProfile } from "@/server/actions/profile";

export function ProfileForm({ defaultValues }: { defaultValues: ProfileFormValues }) {
  const [pending, startTransition] = useTransition();
  const form = useForm({ resolver: zodResolver(profileSchema), defaultValues });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit(() =>
    startTransition(async () => {
      // Send raw form values; the server runs the same schema itself.
      const result = await updateProfile(form.getValues());
      if (result.ok) toast.success("Profile saved");
      else toast.error(result.error);
    }),
  );

  return (
    <form onSubmit={onSubmit} noValidate>
      <FieldGroup>
        <Field data-invalid={!!errors.fullName}>
          <FieldLabel htmlFor="fullName">Full name</FieldLabel>
          <Input id="fullName" autoComplete="name" aria-invalid={!!errors.fullName} {...form.register("fullName")} />
          <FieldError errors={[errors.fullName]} />
        </Field>
        <Field data-invalid={!!errors.college}>
          <FieldLabel htmlFor="college">College</FieldLabel>
          <Input id="college" autoComplete="organization" aria-invalid={!!errors.college} {...form.register("college")} />
          <FieldError errors={[errors.college]} />
        </Field>
        <Field data-invalid={!!errors.graduationYear}>
          <FieldLabel htmlFor="graduationYear">Graduation year</FieldLabel>
          <Input
            id="graduationYear"
            inputMode="numeric"
            placeholder="2027"
            className="max-w-32"
            aria-invalid={!!errors.graduationYear}
            {...form.register("graduationYear")}
          />
          <FieldError errors={[errors.graduationYear]} />
        </Field>
        <Button type="submit" className="self-start" disabled={pending}>
          {pending && <Loader2 className="animate-spin" />}
          Save profile
        </Button>
      </FieldGroup>
    </form>
  );
}
