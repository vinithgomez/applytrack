import "server-only";
import { cache } from "react";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

// Reads for Server Components. RLS already limits rows to the signed-in user;
// the explicit user_id filter keeps queries index-friendly.

/** Columns needed by lists, the board and the dashboard. */
const LIST_COLUMNS =
  "id, company_name, role_title, job_type, status, source, work_mode, location, applied_on, deadline, follow_up_on, comp_type, comp_min, comp_max, exp_min_years, exp_max_years, skills, archived, status_updated_at, created_at, job_post_url";

export async function listApplications({ archived }: { archived?: boolean } = {}) {
  const user = await requireUser();
  const supabase = await createClient();
  let query = supabase
    .from("applications")
    .select(LIST_COLUMNS)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(2000);
  if (archived !== undefined) query = query.eq("archived", archived);
  const { data, error } = await query;
  if (error) throw new Error(`Could not load applications: ${error.message}`);
  return data;
}

export type ApplicationListItem = Awaited<ReturnType<typeof listApplications>>[number];

export const getApplication = cache(async (id: string) => {
  const user = await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("applications")
    .select("*, resume:resumes(id, label, file_name)")
    .eq("user_id", user.id)
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`Could not load application: ${error.message}`);
  return data;
});

export async function getStatusHistory(applicationId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("status_history")
    .select("id, from_status, to_status, changed_at")
    .eq("application_id", applicationId)
    .order("changed_at", { ascending: false });
  if (error) throw new Error(`Could not load status history: ${error.message}`);
  return data;
}
