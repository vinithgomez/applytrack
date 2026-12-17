"use server";

import { revalidatePath } from "next/cache";
import { fail, ok, type ActionResult } from "@/lib/action-result";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { applicationSchema, idSchema, statusSchema } from "@/lib/validations/application";
import type { ApplicationStatus } from "@/lib/constants";

// user_id is never taken from the client: the DB defaults it to auth.uid() and RLS enforces it.

function refresh() {
  revalidatePath("/", "layout");
}

function firstIssue(error: { issues: { message: string }[] }) {
  return error.issues[0]?.message ?? "Check the form and try again.";
}

export async function createApplication(input: unknown): Promise<ActionResult<{ id: string }>> {
  await requireUser();
  const parsed = applicationSchema.safeParse(input);
  if (!parsed.success) return fail(firstIssue(parsed.error));

  const supabase = await createClient();
  const { data, error } = await supabase.from("applications").insert(parsed.data).select("id").single();
  if (error) {
    console.error("createApplication", error);
    return fail("Could not save the application. Please try again.");
  }
  refresh();
  return ok({ id: data.id });
}

export async function updateApplication(id: unknown, input: unknown): Promise<ActionResult<{ id: string }>> {
  await requireUser();
  const parsedId = idSchema.safeParse(id);
  const parsed = applicationSchema.safeParse(input);
  if (!parsedId.success) return fail("Application not found.");
  if (!parsed.success) return fail(firstIssue(parsed.error));

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("applications")
    .update(parsed.data)
    .eq("id", parsedId.data)
    .select("id")
    .maybeSingle();
  if (error) {
    console.error("updateApplication", error);
    return fail("Could not save changes. Please try again.");
  }
  if (!data) return fail("Application not found.");
  refresh();
  return ok({ id: data.id });
}

export async function updateApplicationStatus(
  id: unknown,
  status: unknown,
): Promise<ActionResult<{ status: ApplicationStatus }>> {
  await requireUser();
  const parsedId = idSchema.safeParse(id);
  const parsedStatus = statusSchema.safeParse(status);
  if (!parsedId.success || !parsedStatus.success) return fail("Invalid status change.");

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("applications")
    .update({ status: parsedStatus.data })
    .eq("id", parsedId.data)
    .select("status")
    .maybeSingle();
  if (error || !data) {
    if (error) console.error("updateApplicationStatus", error);
    return fail("Could not update the status. Please try again.");
  }
  refresh();
  return ok({ status: data.status });
}

export async function setApplicationArchived(id: unknown, archived: unknown): Promise<ActionResult> {
  await requireUser();
  const parsedId = idSchema.safeParse(id);
  if (!parsedId.success || typeof archived !== "boolean") return fail("Invalid request.");

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("applications")
    .update({ archived })
    .eq("id", parsedId.data)
    .select("id")
    .maybeSingle();
  if (error || !data) {
    if (error) console.error("setApplicationArchived", error);
    return fail("Could not update the application. Please try again.");
  }
  refresh();
  return ok(undefined);
}

export async function deleteApplication(id: unknown): Promise<ActionResult> {
  await requireUser();
  const parsedId = idSchema.safeParse(id);
  if (!parsedId.success) return fail("Application not found.");

  const supabase = await createClient();
  const { data, error } = await supabase.from("applications").delete().eq("id", parsedId.data).select("id");
  if (error || !data?.length) {
    if (error) console.error("deleteApplication", error);
    return fail("Could not delete the application. Please try again.");
  }
  refresh();
  return ok(undefined);
}
