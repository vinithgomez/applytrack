import type { ReactNode } from "react";
import { ExternalLink as ExternalLinkIcon } from "lucide-react";
import { isHttpUrl } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Renders only http(s) URLs, always in a new tab with noopener/noreferrer. */
export function ExternalLink({ href, children, className }: { href: string | null; children?: ReactNode; className?: string }) {
  if (!href || !isHttpUrl(href)) return <span className="text-muted-foreground">—</span>;
  const label = children ?? new URL(href).hostname.replace(/^www\./, "");
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn("inline-flex max-w-full items-center gap-1 font-medium text-primary underline-offset-4 hover:underline", className)}
    >
      <span className="truncate">{label}</span>
      <ExternalLinkIcon className="size-3.5 shrink-0" aria-hidden />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}
