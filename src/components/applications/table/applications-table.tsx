"use client";

import { useMemo, useState } from "react";
import { useTable } from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ChevronsUpDown, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EmptyState } from "@/components/layout/empty-state";
import { ApplicationCards } from "@/components/applications/table/application-cards";
import { columns, features } from "@/components/applications/table/columns";
import { TablePagination } from "@/components/applications/table/table-pagination";
import { TableToolbar, type Filters } from "@/components/applications/table/table-toolbar";
import type { ApplicationListItem } from "@/server/queries/applications";

const EMPTY_FILTERS: Filters = { status: [], jobType: [], workMode: [], source: [] };

function matches(a: ApplicationListItem, search: string, f: Filters) {
  if (f.status.length && !f.status.includes(a.status)) return false;
  if (f.jobType.length && !f.jobType.includes(a.job_type)) return false;
  if (f.workMode.length && !(a.work_mode && f.workMode.includes(a.work_mode))) return false;
  if (f.source.length && !(a.source && f.source.includes(a.source))) return false;
  if (!search) return true;
  const haystack = `${a.company_name} ${a.role_title}`.toLowerCase();
  return search
    .toLowerCase()
    .split(/\s+/)
    .every((word) => haystack.includes(word));
}

export function ApplicationsTable({
  applications,
  initialFilters,
}: {
  applications: ApplicationListItem[];
  initialFilters?: Partial<Filters>;
}) {
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<Filters>({ ...EMPTY_FILTERS, ...initialFilters });

  const data = useMemo(
    () => applications.filter((a) => matches(a, search.trim(), filters)),
    [applications, search, filters],
  );

  const table = useTable({
    features,
    columns,
    data,
    getRowId: (row) => row.id,
    enableSortingRemoval: false,
    initialState: {
      sorting: [{ id: "applied_on", desc: true }],
      pagination: { pageIndex: 0, pageSize: 20 },
      columnVisibility: { work_mode: false, source: false, location: false, follow_up_on: false },
    },
  });

  const isFiltered = search !== "" || Object.values(filters).some((v) => v.length > 0);
  const reset = () => {
    setSearch("");
    setFilters(EMPTY_FILTERS);
  };
  const rows = table.getRowModel().rows;

  return (
    <div className="flex flex-col gap-4">
      <TableToolbar
        table={table}
        applications={applications}
        search={search}
        onSearch={setSearch}
        filters={filters}
        onFilters={setFilters}
        isFiltered={isFiltered}
        onReset={reset}
      />

      {rows.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="No matching applications"
          description="Try a different search or clear the filters."
          action={
            <Button variant="outline" onClick={reset}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-xl border md:block">
            <Table>
              <TableHeader className="bg-muted/50">
                {table.getHeaderGroups().map((group) => (
                  <TableRow key={group.id}>
                    {group.headers.map((header) => {
                      const sorted = header.column.getIsSorted();
                      return (
                        <TableHead
                          key={header.id}
                          aria-sort={sorted ? (sorted === "asc" ? "ascending" : "descending") : undefined}
                        >
                          {header.isPlaceholder ? null : header.column.getCanSort() ? (
                            <button
                              type="button"
                              onClick={header.column.getToggleSortingHandler()}
                              className="-mx-1 inline-flex items-center gap-1 rounded px-1 font-medium hover:text-foreground"
                            >
                              <table.FlexRender header={header} />
                              {sorted === "asc" ? (
                                <ArrowUp className="size-3.5" />
                              ) : sorted === "desc" ? (
                                <ArrowDown className="size-3.5" />
                              ) : (
                                <ChevronsUpDown className="size-3.5 opacity-40" />
                              )}
                            </button>
                          ) : (
                            <table.FlexRender header={header} />
                          )}
                        </TableHead>
                      );
                    })}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row.id}>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id} className="py-2.5">
                        <table.FlexRender cell={cell} />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <ApplicationCards rows={rows.map((r) => r.original)} />
          <TablePagination table={table} />
        </>
      )}
    </div>
  );
}
