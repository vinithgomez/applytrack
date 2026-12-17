"use server";

import { revalidatePath } from "next/cache";
import { fail, ok, type ActionResult } from "@/lib/action-result";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { profileSchema } from "@/lib/validations/profile";

export async function updateProfile(input: unknown): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Check the form and try again.");

  const supabase = await createClient();
  const { error } = await supabase.from("profiles").upsert({ id: user.id, ...parsed.data });
  if (error) {
    console.error("updateProfile", error);
    return fail("Could not save your profile. Please try again.");
  }
  revalidatePath("/", "layout");
  return ok(undefined);
}
