"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { Controller, useFormContext, type FieldPath } from "react-hook-form";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { ApplicationFormValues } from "@/lib/validations/application";
import { cn } from "@/lib/utils";

type Name = FieldPath<ApplicationFormValues>;
const NONE = "__none__";

function useFieldError(name: Name) {
  const { getFieldState, formState } = useFormContext<ApplicationFormValues>();
  return getFieldState(name, formState).error;
}

/** Initial value rendered into the server HTML, so fields are filled before hydration. */
function useInitialText(name: Name): string {
  const { formState } = useFormContext<ApplicationFormValues>();
  const value = formState.defaultValues?.[name as keyof ApplicationFormValues];
  return typeof value === "string" ? value : "";
}

export function TextField({
  name,
  label,
  description,
  className,
  ...input
}: { name: Name; label: string; description?: ReactNode } & Omit<ComponentProps<typeof Input>, "name">) {
  const { register } = useFormContext<ApplicationFormValues>();
  const error = useFieldError(name);
  const initial = useInitialText(name);
  return (
    <Field data-invalid={!!error} className={className}>
      <FieldLabel htmlFor={name}>{label}</FieldLabel>
      <Input id={name} aria-invalid={!!error} defaultValue={initial} {...input} {...register(name)} />
      {description && <FieldDescription>{description}</FieldDescription>}
      <FieldError errors={[error]} />
    </Field>
  );
}

export function TextAreaField({
  name,
  label,
  className,
  ...props
}: { name: Name; label: string } & Omit<ComponentProps<typeof Textarea>, "name">) {
  const { register } = useFormContext<ApplicationFormValues>();
  const error = useFieldError(name);
  const initial = useInitialText(name);
  return (
    <Field data-invalid={!!error} className={className}>
      <FieldLabel htmlFor={name}>{label}</FieldLabel>
      <Textarea id={name} aria-invalid={!!error} defaultValue={initial} {...props} {...register(name)} />
      <FieldError errors={[error]} />
    </Field>
  );
}

/** Select bound to a string field. `optional` adds a "—" choice stored as "". */
export function SelectField({
  name,
  label,
  options,
  optional,
  className,
}: {
  name: Name;
  label: string;
  options: { value: string; label: ReactNode }[];
  optional?: boolean;
  className?: string;
}) {
  const { control } = useFormContext<ApplicationFormValues>();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={!!fieldState.error} className={className}>
          <FieldLabel htmlFor={name}>{label}</FieldLabel>
          <Select
            value={(field.value as string) || (optional ? NONE : "")}
            onValueChange={(v) => field.onChange(v === NONE ? "" : v)}
          >
            <SelectTrigger id={name} className="w-full" aria-invalid={!!fieldState.error} onBlur={field.onBlur}>
              <SelectValue placeholder="Select…" />
            </SelectTrigger>
            <SelectContent position="popper">
              {optional && <SelectItem value={NONE}>—</SelectItem>}
              {options.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldError errors={[fieldState.error]} />
        </Field>
      )}
    />
  );
}

/** Collapsible form section. Starts open when `defaultOpen` (e.g. it has values). */
export function FormSection({
  title,
  description,
  defaultOpen = false,
  hasError = false,
  children,
}: {
  title: string;
  description?: string;
  defaultOpen?: boolean;
  hasError?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const isOpen = open || hasError;
  return (
    <Collapsible open={isOpen} onOpenChange={setOpen} className="rounded-xl border bg-card">
      <CollapsibleTrigger className="flex w-full items-center justify-between gap-3 rounded-xl px-4 py-3 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
        <span>
          <span className="block font-medium">{title}</span>
          {description && <span className="block text-sm text-muted-foreground">{description}</span>}
        </span>
        <ChevronDown className={cn("size-4 shrink-0 text-muted-foreground transition-transform", isOpen && "rotate-180")} />
      </CollapsibleTrigger>
      <CollapsibleContent className="grid gap-4 px-4 pb-4 sm:grid-cols-2">{children}</CollapsibleContent>
    </Collapsible>
  );
}
