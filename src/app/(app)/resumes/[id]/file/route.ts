import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { idSchema } from "@/lib/validations/application";

const SIGNED_URL_TTL_SECONDS = 60;

/**
 * Opens a resume PDF via a short-lived signed URL.
 * `?download=1` downloads it instead of previewing. RLS limits lookups to the user's own rows.
 */
export async function GET(request: NextRequest, { params }: RouteContext<"/resumes/[id]/file">) {
  const { id } = await params;
  if (!idSchema.safeParse(id).success) return new NextResponse("Not found", { status: 404 });

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) return NextResponse.redirect(new URL("/login", request.url));

  const { data: resume } = await supabase.from("resumes").select("file_path, file_name").eq("id", id).maybeSingle();
  if (!resume) return new NextResponse("Not found", { status: 404 });

  const download = request.nextUrl.searchParams.get("download") === "1";
  const { data, error } = await supabase.storage
    .from("resumes")
    .createSignedUrl(resume.file_path, SIGNED_URL_TTL_SECONDS, download ? { download: resume.file_name ?? true } : undefined);
  if (error || !data) return new NextResponse("Could not open the file", { status: 502 });

  const response = NextResponse.redirect(data.signedUrl, 303);
  response.headers.set("Cache-Control", "no-store");
  return response;
}
