import Link from "next/link";
import { SearchX } from "lucide-react";
import { EmptyState } from "@/components/layout/empty-state";
import { Button } from "@/components/ui/button";

export default function AppNotFound() {
  return (
    <EmptyState
      icon={SearchX}
      title="Not found"
      description="It may have been deleted, or the link is wrong."
      action={
        <Button asChild>
          <Link href="/applications">Go to applications</Link>
        </Button>
      }
    />
  );
}
