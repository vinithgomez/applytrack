"use client";

import { Columns3, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StatusDot } from "@/components/applications/status-badge";
import { COLUMN_LABELS } from "@/components/applications/table/columns";
import { FacetFilter } from "@/components/applications/table/facet-filter";
import {
  APPLICATION_STATUSES,
  JOB_SOURCES,
  JOB_SOURCE_LABELS,
  JOB_TYPES,
  JOB_TYPE_LABELS,
  STATUS_META,
  WORK_MODES,
  WORK_MODE_LABELS,
  type ApplicationStatus,
  type JobSource,
  type JobType,
  type WorkMode,
} from "@/lib/constants";
import type { ApplicationListItem } from "@/server/queries/applications";
import type { ApplicationsTableInstance as AppTable } from "@/components/applications/table/columns";

export type Filters = {
  status: ApplicationStatus[];
  jobType: JobType[];
  workMode: WorkMode[];
  source: JobSource[];
};


function countBy<K extends string>(items: ApplicationListItem[], key: (a: ApplicationListItem) => K | null) {
  const out: Partial<Record<K, number>> = {};
  for (const a of items) {
    const k = key(a);
    if (k) out[k] = (out[k] ?? 0) + 1;
  }
  return out;
}

const SORTS = [
  { value: "applied_on:desc", label: "Newest applied" },
  { value: "applied_on:asc", label: "Oldest applied" },
  { value: "deadline:asc", label: "Deadline soonest" },
  { value: "company_name:asc", label: "Company A–Z" },
  { value: "status:asc", label: "Status" },
  { value: "pay:desc", label: "Highest pay" },
];

export function TableToolbar({
  table,
  applications,
  search,
  onSearch,
  filters,
  onFilters,
  isFiltered,
  onReset,
}: {
  table: AppTable;
  applications: ApplicationListItem[];
  search: string;
  onSearch: (v: string) => void;
  filters: Filters;
  onFilters: (f: Filters) => void;
  isFiltered: boolean;
  onReset: () => void;
}) {
  const set = <K extends keyof Filters>(key: K) => (value: Filters[K]) => onFilters({ ...filters, [key]: value });
  const sort = table.state.sorting[0];

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-2">
        <div className="relative flex-1 md:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search company or role"
            aria-label="Search company or role"
            className="pl-8"
          />
        </div>
        <Select
          value={sort ? `${sort.id}:${sort.desc ? "desc" : "asc"}` : undefined}
          onValueChange={(v) => {
            const [id, dir] = v.split(":");
            table.setSorting([{ id, desc: dir === "desc" }]);
          }}
        >
          <SelectTrigger className="md:hidden" aria-label="Sort by">
            <SelectValue placeholder="Sort" />
          </SelectTrigger>
          <SelectContent position="popper" align="end">
            {SORTS.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <FacetFilter
          title="Status"
          selected={filters.status}
          onChange={set("status")}
          counts={countBy(applications, (a) => a.status)}
          options={APPLICATION_STATUSES.map((s) => ({
            value: s,
            label: (
              <span className="flex items-center gap-2">
                <StatusDot status={s} />
                {STATUS_META[s].label}
              </span>
            ),
          }))}
        />
        <FacetFilter
          title="Type"
          selected={filters.jobType}
          onChange={set("jobType")}
          counts={countBy(applications, (a) => a.job_type)}
          options={JOB_TYPES.map((v) => ({ value: v, label: JOB_TYPE_LABELS[v] }))}
        />
        <FacetFilter
          title="Work mode"
          selected={filters.workMode}
          onChange={set("workMode")}
          counts={countBy(applications, (a) => a.work_mode)}
          options={WORK_MODES.map((v) => ({ value: v, label: WORK_MODE_LABELS[v] }))}
        />
        <FacetFilter
          title="Source"
          selected={filters.source}
          onChange={set("source")}
          counts={countBy(applications, (a) => a.source)}
          options={JOB_SOURCES.map((v) => ({ value: v, label: JOB_SOURCE_LABELS[v] }))}
        />
        {isFiltered && (
          <Button variant="ghost" onClick={onReset}>
            Reset <X />
          </Button>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="ml-auto hidden md:inline-flex">
              <Columns3 /> Columns
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuLabel>Show columns</DropdownMenuLabel>
            {table
              .getAllLeafColumns()
              .filter((c) => c.getCanHide())
              .map((c) => (
                <DropdownMenuCheckboxItem
                  key={c.id}
                  checked={c.getIsVisible()}
                  onCheckedChange={(on) => c.toggleVisibility(on === true)}
                  onSelect={(e) => e.preventDefault()}
                >
                  {COLUMN_LABELS[c.id] ?? c.id}
                </DropdownMenuCheckboxItem>
              ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
