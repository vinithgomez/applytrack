import { requireUser } from "@/lib/auth";

// Defense in depth: proxy.ts already redirects signed-out users, but the layout re-verifies.
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await requireUser();
  return <div className="flex flex-1 flex-col">{children}</div>;
}
