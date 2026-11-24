import Link from "next/link";
import { BriefcaseBusiness } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <Link href={href} className={cn("inline-flex items-center gap-2 font-semibold tracking-tight", className)}>
      <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
        <BriefcaseBusiness className="size-4" aria-hidden />
      </span>
      <span className="text-lg">ApplyTrack</span>
    </Link>
  );
}
