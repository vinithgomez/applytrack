import "server-only";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export async function listResumes() {
  const user = await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("resumes")
    .select("id, label, file_name, file_size, is_default, notes, created_at, applications(count)")
    .eq("user_id", user.id)
    .order("is_default", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Could not load resumes: ${error.message}`);
  return data.map(({ applications, ...r }) => ({ ...r, linkedCount: applications[0]?.count ?? 0 }));
}

export type ResumeListItem = Awaited<ReturnType<typeof listResumes>>[number];

/** Minimal list for the "resume used" picker. */
export async function listResumeOptions() {
  const user = await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("resumes")
    .select("id, label, is_default")
    .eq("user_id", user.id)
    .order("is_default", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Could not load resumes: ${error.message}`);
  return data;
}

export type ResumeOption = Awaited<ReturnType<typeof listResumeOptions>>[number];
