"use client";

import { Check, Pencil, Trash2, Clock } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { Priority, Task } from "@/lib/types";

const priorityStyles: Record<
  Priority,
  { label: string; tagClass: string }
> = {
  High: {
    label: "High",
    tagClass: "bg-[var(--pink)] text-white",
  },
  Medium: {
    label: "Med",
    tagClass: "bg-[var(--yellow)] text-black",
  },
  Low: {
    label: "Low",
    tagClass: "bg-[var(--blue)] text-white",
  },
};

function formatDueDate(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diffDays = Math.round(
    (target.getTime() - today.getTime()) / 86400000
  );
  const dateStr = d.toLocaleDateString(undefined, {
    month: "short",
    day: "2-digit",
  });
  if (diffDays === 0) return `DUE TODAY · ${dateStr}`;
  if (diffDays === 1) return `DUE TOMORROW · ${dateStr}`;
  if (diffDays < 0) return `OVERDUE · ${dateStr}`;
  return `DUE ${dateStr}`;
}

function isOverdue(iso: string | null, done: boolean): boolean {
  if (!iso || done) return false;
  const d = new Date(iso);
  return !isNaN(d.getTime()) && d.getTime() < Date.now();
}

export function TaskRow({
  task,
  onToggle,
  onEdit,
  onDelete,
}: {
  task: Task;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const ps = priorityStyles[task.priority];
  const overdue = isOverdue(task.dueDate, task.done);
  const dueLabel = formatDueDate(task.dueDate);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.16, ease: [0.2, 0.6, 0.2, 1] }}
      className={cn(
        "brutal-card brutal-press flex items-start gap-3 p-3 sm:items-center sm:gap-4 sm:p-4",
        task.done && "bg-neutral-100"
      )}
    >
      {/* Done toggle — a hard-shadow checkbox square */}
      <button
        type="button"
        onClick={onToggle}
        aria-label={task.done ? "Mark as active" : "Mark as complete"}
        className={cn(
          "mt-0.5 flex size-9 shrink-0 items-center justify-center border-2 border-black shadow-brutal-xs transition-colors sm:mt-0",
          task.done ? "bg-[var(--yellow)]" : "bg-white hover:bg-neutral-100"
        )}
      >
        {task.done && <Check className="size-5" strokeWidth={3} />}
      </button>

      {/* Main content */}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              "font-display text-base uppercase tracking-tight sm:text-lg",
              task.done
                ? "text-neutral-400 line-through"
                : "text-black"
            )}
          >
            {task.title}
          </span>
          <span className={cn("brutal-tag", ps.tagClass)}>{ps.label}</span>
        </div>

        {task.description && (
          <p
            className={cn(
              "mt-1.5 line-clamp-2 text-sm font-medium",
              task.done ? "text-neutral-400" : "text-neutral-600"
            )}
          >
            {task.description}
          </p>
        )}

        {dueLabel && (
          <p
            className={cn(
              "mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-widest",
              overdue ? "text-[var(--pink)]" : "text-neutral-500"
            )}
          >
            <Clock className="size-3" />
            {dueLabel}
          </p>
        )}
      </div>

      {/* Actions */}
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={onEdit}
          aria-label="Edit task"
          className="brutal-btn flex size-9 items-center justify-center !px-0 shadow-brutal-xs"
        >
          <Pencil className="size-4" />
        </button>
        <button
          type="button"
          onClick={onDelete}
          aria-label="Delete task"
          className="brutal-btn brutal-btn-danger flex size-9 items-center justify-center !px-0 shadow-brutal-xs"
        >
          <Trash2 className="size-4" />
        </button>
      </div>
    </motion.div>
  );
}
