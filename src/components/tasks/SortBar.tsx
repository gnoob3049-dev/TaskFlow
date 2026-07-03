"use client";

import { cn } from "@/lib/utils";

export type SortKey =
  | "manual"
  | "created-desc"
  | "created-asc"
  | "due-asc"
  | "priority-desc"
  | "alpha-asc";

interface SortBarProps {
  value: SortKey;
  onChange: (s: SortKey) => void;
}

const options: { value: SortKey; label: string }[] = [
  { value: "manual", label: "Manual" },
  { value: "created-desc", label: "Newest" },
  { value: "created-asc", label: "Oldest" },
  { value: "due-asc", label: "Due date" },
  { value: "priority-desc", label: "Priority" },
  { value: "alpha-asc", label: "A–Z" },
];

export function SortBar({ value, onChange }: SortBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="font-display text-[11px] uppercase tracking-[0.2em] text-foreground">
        Sort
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
