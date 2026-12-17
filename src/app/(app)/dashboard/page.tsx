import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { getProfile } from "@/lib/auth";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const profile = await getProfile();
  return <PageHeader title={`Hi ${profile?.full_name?.split(" ")[0] ?? "there"}`} />;
}
