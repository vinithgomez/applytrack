"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { fail, ok, type ActionResult } from "@/lib/action-result";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { idSchema } from "@/lib/validations/application";
import { createResumeSchema, resumeFileSchema, updateResumeSchema } from "@/lib/validations/resume";

const BUCKET = "resumes";
// Storage path is always derived from the session: {user_id}/{resume_id}.pdf
const pathFor = (userId: string, resumeId: string) => `${userId}/${resumeId}.pdf`;

function refresh() {
  revalidatePath("/", "layout");
}

/**
 * Step 1 of an upload: validate the file and return a one-time signed upload URL.
 * The browser uploads directly to Storage (keeps 5 MB files off the server).
 */
export async function prepareResumeUpload(
  input: unknown,
): Promise<ActionResult<{ id: string; path: string; token: string }>> {
  const user = await requireUser();
  const parsed = resumeFileSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Invalid file.");

  const id = randomUUID();
  const supabase = await createClient();
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUploadUrl(pathFor(user.id, id));
  if (error || !data) {
    console.error("prepareResumeUpload", error);
    return fail("Could not start the upload. Please try again.");
  }
  return ok({ id, path: data.path, token: data.token });
}

/** Step 2: the file is in Storage — verify it and create the row. */
export async function createResume(input: unknown): Promise<ActionResult<{ id: string }>> {
  const user = await requireUser();
  const parsed = createResumeSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Check the form and try again.");
  const { id, label, fileName, notes, isDefault } = parsed.data;
  const path = pathFor(user.id, id);

  const supabase = await createClient();
  const { data: info, error: infoError } = await supabase.storage.from(BUCKET).info(path);
  if (infoError || !info) return fail("The upload did not finish. Please try again.");

  const { count } = await supabase.from("resumes").select("id", { count: "exact", head: true }).eq("user_id", user.id);
  const { error } = await supabase.from("resumes").insert({
    id,
    label,
    notes,
    file_path: path,
    file_name: fileName,
    file_size: info.size ?? null,
    // The first resume becomes the default automatically.
    is_default: isDefault || count === 0,
  });
  if (error) {
    console.error("createResume", error);
    await supabase.storage.from(BUCKET).remove([path]);
    return fail("Could not save the resume. Please try again.");
  }
  refresh();
  return ok({ id });
}

export async function updateResume(input: unknown): Promise<ActionResult> {
  await requireUser();
  const parsed = updateResumeSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Check the form and try again.");
  const { id, label, notes } = parsed.data;

  const supabase = await createClient();
  const { data, error } = await supabase.from("resumes").update({ label, notes }).eq("id", id).select("id").maybeSingle();
  if (error || !data) {
    if (error) console.error("updateResume", error);
    return fail("Could not save changes. Please try again.");
  }
  refresh();
  return ok(undefined);
}

export async function setDefaultResume(id: unknown): Promise<ActionResult> {
  await requireUser();
  const parsedId = idSchema.safeParse(id);
  if (!parsedId.success) return fail("Resume not found.");

  const supabase = await createClient();
  // A DB trigger clears the previous default.
  const { data, error } = await supabase
    .from("resumes")
    .update({ is_default: true })
    .eq("id", parsedId.data)
    .select("id")
    .maybeSingle();
  if (error || !data) {
    if (error) console.error("setDefaultResume", error);
    return fail("Could not set the default resume.");
  }
  refresh();
  return ok(undefined);
}

/** Deletes the row (linked applications keep their data; resume_id becomes null) and the PDF. */
export async function deleteResume(id: unknown): Promise<ActionResult> {
  const user = await requireUser();
  const parsedId = idSchema.safeParse(id);
  if (!parsedId.success) return fail("Resume not found.");

  const supabase = await createClient();
  const { data, error } = await supabase.from("resumes").delete().eq("id", parsedId.data).select("file_path");
  if (error || !data?.length) {
    if (error) console.error("deleteResume", error);
    return fail("Could not delete the resume. Please try again.");
  }
  const { error: storageError } = await supabase.storage.from(BUCKET).remove([pathFor(user.id, parsedId.data)]);
  if (storageError) console.error("deleteResume storage", storageError);
  refresh();
  return ok(undefined);
}
