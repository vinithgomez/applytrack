import type { Metadata } from "next";
import Link from "next/link";
import { Kanban, Plus } from "lucide-react";
import { KanbanBoard } from "@/components/board/kanban-board";
import { EmptyState } from "@/components/layout/empty-state";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { listApplications } from "@/server/queries/applications";

export const metadata: Metadata = { title: "Board" };

export default async function BoardPage() {
  const applications = await listApplications({ archived: false });

  return (
    <>
      <PageHeader
        title="Board"
        description="Drag cards between columns to update their status. On a phone, press and hold a card, or use its arrow menu."
      />
      {applications.length === 0 ? (
        <EmptyState
          icon={Kanban}
          title="Your board is empty"
          description="Add an application and it shows up here, in the column for its status."
          action={
            <Button asChild>
              <Link href="/applications/new">
                <Plus /> Add application
              </Link>
            </Button>
          }
        />
      ) : (
        <KanbanBoard applications={applications} />
      )}
    </>
  );
}
