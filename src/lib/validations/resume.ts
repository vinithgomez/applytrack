import { z } from "zod";
import { RESUME_MAX_BYTES } from "@/lib/constants";

export const resumeLabelSchema = z.string().trim().min(1, "Give this resume a label").max(80, "Label is too long");
const notes = z
  .string()
  .trim()
  .max(1000, "Notes are too long")
  .transform((v) => v || null);

/** Checked before issuing a signed upload URL. */
export const resumeFileSchema = z.object({
  fileName: z.string().trim().min(1).max(200),
  fileSize: z
    .number()
    .int()
    .positive("The file is empty")
    .max(RESUME_MAX_BYTES, "PDFs must be 5 MB or smaller"),
  contentType: z.literal("application/pdf", "Only PDF files are allowed"),
});

/** Creates the DB row after the browser uploaded the file. */
export const createResumeSchema = z.object({
  id: z.uuid(),
  label: resumeLabelSchema,
  fileName: z.string().trim().min(1).max(200),
  notes,
  isDefault: z.boolean(),
});

export const updateResumeSchema = z.object({
  id: z.uuid(),
  label: resumeLabelSchema,
  notes,
});

/** Shared by the upload form (client) — the file itself is checked separately. */
export const resumeFormSchema = z.object({
  label: resumeLabelSchema,
  notes: z.string().max(1000, "Notes are too long"),
  isDefault: z.boolean(),
});

export type ResumeFormValues = z.input<typeof resumeFormSchema>;

/** True if the bytes start with the PDF signature "%PDF-". */
export function hasPdfSignature(bytes: Uint8Array): boolean {
  return bytes.length >= 5 && String.fromCharCode(...bytes.slice(0, 5)) === "%PDF-";
}

/** "SDE_Resume_v3.pdf" → "SDE Resume v3". */
export function labelFromFileName(name: string): string {
  return name
    .replace(/\.pdf$/i, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
}
