"use client";

import Link from "next/link";
import {
  columnVisibilityFeature,
  createColumnHelper,
  createPaginatedRowModel,
  createSortedRowModel,
  rowPaginationFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_text,
  tableFeatures,
  type ReactTable,
} from "@tanstack/react-table";
import { ApplicationActions } from "@/components/applications/application-actions";
import { StatusBadge } from "@/components/applications/status-badge";
import { JOB_SOURCE_LABELS, JOB_TYPE_LABELS, STATUS_META, WORK_MODE_LABELS } from "@/lib/constants";
import { formatComp, formatDate, formatRelativeDay } from "@/lib/format";
import type { ApplicationListItem } from "@/server/queries/applications";

export const features = tableFeatures({
  columnVisibilityFeature,
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, text: sortFn_text },
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
});

const helper = createColumnHelper<typeof features, ApplicationListItem>();

/** Annualised rupees, so CTC and stipends sort together. */
function annualPay(a: ApplicationListItem): number | undefined {
  const v = a.comp_max ?? a.comp_min;
  if (v == null) return undefined;
  return a.comp_type === "stipend_monthly" ? v * 12 : v;
}

const statusOrder = Object.keys(STATUS_META);

export const COLUMN_LABELS: Record<string, string> = {
  company_name: "Company",
  role_title: "Role",
  status: "Status",
  job_type: "Type",
  work_mode: "Work mode",
  source: "Source",
  location: "Location",
  pay: "Pay",
  applied_on: "Applied",
  deadline: "Deadline",
  follow_up_on: "Follow up",
};

export const columns = helper.columns([
  helper.accessor("company_name", {
    header: "Company",
    sortFn: "text",
    cell: ({ row }) => (
      <Link
        href={`/applications/${row.original.id}`}
        className="font-medium underline-offset-4 outline-none hover:underline focus-visible:underline"
      >
        {row.original.company_name}
      </Link>
    ),
    enableHiding: false,
  }),
  helper.accessor("role_title", { header: "Role", sortFn: "text" }),
  helper.accessor((a) => statusOrder.indexOf(a.status), {
    id: "status",
    header: "Status",
    cell: ({ row }) => <StatusBadge status={row.original.status} />,
  }),
  helper.accessor("job_type", { header: "Type", cell: ({ getValue }) => JOB_TYPE_LABELS[getValue()] }),
  helper.accessor((a) => a.work_mode ?? undefined, {
    id: "work_mode",
    header: "Work mode",
    sortUndefined: "last",
    cell: ({ row }) => (row.original.work_mode ? WORK_MODE_LABELS[row.original.work_mode] : "—"),
  }),
  helper.accessor((a) => a.source ?? undefined, {
    id: "source",
    header: "Source",
    sortUndefined: "last",
    cell: ({ row }) => (row.original.source ? JOB_SOURCE_LABELS[row.original.source] : "—"),
  }),
  helper.accessor((a) => a.location ?? undefined, {
    id: "location",
    header: "Location",
    sortUndefined: "last",
    cell: ({ row }) => row.original.location ?? "—",
  }),
  helper.accessor(annualPay, {
    id: "pay",
    header: "Pay",
    sortUndefined: "last",
    cell: ({ row }) => <span className="whitespace-nowrap">{formatComp(row.original)}</span>,
  }),
  helper.accessor((a) => a.applied_on ?? undefined, {
    id: "applied_on",
    header: "Applied",
    sortFn: "alphanumeric",
    sortUndefined: "last",
    cell: ({ row }) => <span className="whitespace-nowrap">{formatDate(row.original.applied_on)}</span>,
  }),
  helper.accessor((a) => a.deadline ?? undefined, {
    id: "deadline",
    header: "Deadline",
    sortFn: "alphanumeric",
    sortUndefined: "last",
    cell: ({ row }) =>
      row.original.deadline ? (
        <span className="whitespace-nowrap" title={formatDate(row.original.deadline)}>
          {formatRelativeDay(row.original.deadline)}
        </span>
      ) : (
        "—"
      ),
  }),
  helper.accessor((a) => a.follow_up_on ?? undefined, {
    id: "follow_up_on",
    header: "Follow up",
    sortFn: "alphanumeric",
    sortUndefined: "last",
    cell: ({ row }) =>
      row.original.follow_up_on ? (
        <span className="whitespace-nowrap" title={formatDate(row.original.follow_up_on)}>
          {formatRelativeDay(row.original.follow_up_on)}
        </span>
      ) : (
        "—"
      ),
  }),
  helper.display({
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    enableHiding: false,
    cell: ({ row }) => (
      <ApplicationActions id={row.original.id} company={row.original.company_name} archived={row.original.archived} compact />
    ),
  }),
]);

export type ApplicationsTableInstance = ReactTable<typeof features, ApplicationListItem>;
