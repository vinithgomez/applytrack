import Link from "next/link";
import { Logo } from "@/components/brand/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 bg-muted/40 px-4 py-12">
      <Logo />
      <div className="w-full max-w-sm">{children}</div>
      <Link href="/privacy" className="text-sm text-muted-foreground underline-offset-4 hover:underline">
        Privacy policy
      </Link>
    </main>
  );
}
