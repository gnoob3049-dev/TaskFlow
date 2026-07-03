"use client";

import { Check, Pencil, Trash2, Clock } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { Priority, Task } from "@/lib/types";

const priorityStyles: Record<Priority, { label: string; color: string; dot: string }> = {
  High: { label: "HIGH", color: "text-[#e88a6a]", dot: "bg-[#e88a6a]" },
  Medium: { label: "MED", color: "text-amber", dot: "bg-amber" },
  Low: { label: "LOW", color: "text-[#8a6a28]", dot: "bg-[#8a6a28]" },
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
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className={cn(
        "solari-panel group flex items-start gap-3 rounded-md p-3 sm:items-center sm:gap-4 sm:p-4",
        task.done && "opacity-60"
      )}
    >
      {/* Done toggle flap */}
      <button
        type="button"
        onClick={onToggle}
        aria-label={task.done ? "Mark as active" : "Mark as complete"}
        className={cn(
          "digit-housing mt-0.5 flex size-8 shrink-0 items-center justify-center sm:mt-0",
          task.done
            ? "border-[#8a6a28] text-amber"
            : "text-transparent hover:border-[#8a6a28]"
        )}
      >
        <Check className="size-4" strokeWidth={3} />
      </button>

      {/* Main content */}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              "truncate text-sm uppercase tracking-wider sm:text-base",
              task.done ? "amber-muted line-through" : "amber-glow text-amber"
            )}
          >
            {task.title}
          </span>
          <span
            className={cn(
              "inline-flex items-center gap-1 border px-1.5 py-0.5 text-[10px] uppercase tracking-widest",
              ps.color,
              "border-[#3a2e14]"
            )}
          >
            <span className={cn("size-1.5 rounded-full", ps.dot)} />
            {ps.label}
          </span>
        </div>

        {task.description && (
          <p
            className={cn(
              "mt-1 line-clamp-2 text-xs leading-relaxed",
              task.done ? "amber-dim" : "amber-muted"
            )}
          >
            {task.description}
          </p>
        )}

        {dueLabel && (
          <p
            className={cn(
              "mt-1.5 inline-flex items-center gap-1 text-[11px] uppercase tracking-widest",
              overdue ? "text-[#e88a6a]" : "amber-muted"
            )}
          >
            <Clock className="size-3" />
            {dueLabel}
          </p>
        )}
      </div>

      {/* Actions */}
      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={onEdit}
          aria-label="Edit task"
          className="flex size-8 items-center justify-center rounded-sm border border-[#333] text-amber-muted transition-colors hover:border-[#8a6a28] hover:text-amber"
        >
          <Pencil className="size-3.5" />
        </button>
        <button
          type="button"
          onClick={onDelete}
          aria-label="Delete task"
          className="flex size-8 items-center justify-center rounded-sm border border-[#3a2418] text-[#8a5a4a] transition-colors hover:border-[#5a2418] hover:text-[#e88a6a]"
        >
          <Trash2 className="size-3.5" />
        </button>
      </div>
    </motion.div>
  );
}
