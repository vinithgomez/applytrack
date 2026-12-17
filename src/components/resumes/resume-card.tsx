"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Download, Eye, FileText, MoreHorizontal, Pencil, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EditResumeDialog } from "@/components/resumes/edit-resume-dialog";
import { formatBytes, formatDate } from "@/lib/format";
import { deleteResume, setDefaultResume } from "@/server/actions/resumes";
import type { ResumeListItem } from "@/server/queries/resumes";

export function ResumeCard({ resume }: { resume: ResumeListItem }) {
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();
  const fileUrl = `/resumes/${resume.id}/file`;

  const makeDefault = () =>
    startTransition(async () => {
      const result = await setDefaultResume(resume.id);
      if (result.ok) toast.success(`"${resume.label}" is now your default`);
      else toast.error(result.error);
    });

  const remove = () =>
    startTransition(async () => {
      const result = await deleteResume(resume.id);
      if (result.ok) toast.success(`Deleted "${resume.label}"`);
      else toast.error(result.error);
      setConfirming(false);
    });

  return (
    <li className="flex min-w-0 flex-col gap-3 rounded-xl border bg-card p-4">
      <div className="flex items-start gap-3">
        <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
          <FileText className="size-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="truncate font-medium">{resume.label}</h2>
            {resume.is_default && (
              <Badge variant="secondary" className="gap-1">
                <Star className="size-3 fill-current" /> Default
              </Badge>
            )}
          </div>
          <p className="truncate text-xs text-muted-foreground">
            {resume.file_name ?? "resume.pdf"}
            {resume.file_size ? ` · ${formatBytes(resume.file_size)}` : ""} · {formatDate(resume.created_at)}
          </p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${resume.label}`} disabled={pending}>
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <a href={`${fileUrl}?download=1`}>
                <Download /> Download
              </a>
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => setEditing(true)}>
              <Pencil /> Edit
            </DropdownMenuItem>
            {!resume.is_default && (
              <DropdownMenuItem onSelect={makeDefault}>
                <Star /> Set as default
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onSelect={() => setConfirming(true)}>
              <Trash2 /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {resume.notes && <p className="line-clamp-2 text-sm text-muted-foreground">{resume.notes}</p>}

      <div className="mt-auto flex items-center justify-between gap-2">
        <span className="text-xs text-muted-foreground">
          Used in {resume.linkedCount} application{resume.linkedCount === 1 ? "" : "s"}
        </span>
        <Button variant="outline" size="sm" asChild>
          <a href={fileUrl} target="_blank" rel="noopener noreferrer">
            <Eye /> Preview
          </a>
        </Button>
      </div>

      <EditResumeDialog resume={resume} open={editing} onOpenChange={setEditing} />

      <AlertDialog open={confirming} onOpenChange={(o) => !pending && setConfirming(o)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete &ldquo;{resume.label}&rdquo;?</AlertDialogTitle>
            <AlertDialogDescription>
              {resume.linkedCount > 0 ? (
                <>
                  It&apos;s linked to{" "}
                  <strong className="text-foreground">
                    {resume.linkedCount} application{resume.linkedCount === 1 ? "" : "s"}
                  </strong>
                  . Those applications stay, but will no longer show which resume you used.{" "}
                </>
              ) : null}
              The PDF is deleted permanently. This can&apos;t be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={pending}
              onClick={(e) => {
                e.preventDefault();
                remove();
              }}
            >
              Delete resume
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </li>
  );
}

export function ResumeLinkHint() {
  return (
    <p className="text-sm text-muted-foreground">
      Pick which resume you used when you{" "}
      <Link href="/applications/new" className="font-medium text-foreground underline-offset-4 hover:underline">
        add an application
      </Link>
      , then compare results by resume version later.
    </p>
  );
}
