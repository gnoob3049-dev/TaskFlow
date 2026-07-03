"use client";

import { cn } from "@/lib/utils";
import { PRIORITIES, type Priority } from "@/lib/types";

export type StatusFilter = "all" | "active" | "completed";
export type PriorityFilter = "all" | Priority;

interface FilterBarProps {
  status: StatusFilter;
  priority: PriorityFilter;
  onStatusChange: (s: StatusFilter) => void;
  onPriorityChange: (p: PriorityFilter) => void;
}

const statusOptions: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "completed", label: "Done" },
];

const priorityOptions: { value: PriorityFilter; label: string }[] = [
  { value: "all", label: "All" },
  ...PRIORITIES.map((p) => ({ value: p as PriorityFilter, label: p })),
];

export function FilterBar({
  status,
  priority,
  onStatusChange,
  onPriorityChange,
}: FilterBarProps) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <FilterGroup
        label="Status"
        options={statusOptions}
        value={status}
        onChange={(v) => onStatusChange(v as StatusFilter)}
      />
      <FilterGroup
        label="Priority"
        options={priorityOptions}
        value={priority}
        onChange={(v) => onPriorityChange(v as PriorityFilter)}
      />
    </div>
  );
}

function FilterGroup({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="font-display text-[11px] uppercase tracking-[0.2em] text-foreground">
        {label}
      </span>
      <div className="flex flex-wrap items-center gap-2">
        {options.map((opt) => {
          const active = opt.value === value;
          return (
            <button
              key={opt.value}
              type="button"
              aria-pressed={active}
              data-active={active}
              onClick={() => onChange(opt.value)}
              className={cn(
                "brutal-chip px-3 py-1.5 text-xs shadow-brutal-xs",
                active && "shadow-none translate-x-[2px] translate-y-[2px]"
              )}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
