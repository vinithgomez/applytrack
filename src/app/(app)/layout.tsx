import Link from "next/link";
import { Plus } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { MobileNav, SidebarNav } from "@/components/layout/nav-links";
import { UserMenu } from "@/components/layout/user-menu";
import { Button } from "@/components/ui/button";
import { getProfile, requireUser } from "@/lib/auth";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  // Defense in depth: proxy.ts already redirects signed-out users, but the layout re-verifies.
  const [user, profile] = await Promise.all([requireUser(), getProfile()]);
  const name = profile?.full_name || user.email;

  return (
    <div className="flex min-h-dvh flex-1">
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col gap-6 border-r bg-sidebar p-3 md:flex">
        <Logo href="/dashboard" className="px-1 pt-1" />
        <Button asChild size="lg" className="w-full">
          <Link href="/applications/new">
            <Plus /> Add application
          </Link>
        </Button>
        <SidebarNav />
        <div className="mt-auto">
          <UserMenu name={name} email={user.email} showName />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-background px-4 md:hidden">
          <Logo href="/dashboard" />
          <div className="flex items-center gap-2">
            <Button asChild size="icon-lg" aria-label="Add application">
              <Link href="/applications/new">
                <Plus />
              </Link>
            </Button>
            <UserMenu name={name} email={user.email} />
          </div>
        </header>
        <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 pt-6 pb-24 md:px-8 md:pb-10">
          {children}
        </main>
      </div>
      <MobileNav />
    </div>
  );
}
