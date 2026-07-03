"use client";

import { useState } from "react";
import { Check, Pencil, Trash2, Clock, Copy } from "lucide-react";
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

function dueInfo(iso: string | null): {
  label: string;
  chipClass: string;
  overdue: boolean;
} | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (isNaN(d.getTime())) return null;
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
  if (diffDays === 0)
    return { label: `Today · ${dateStr}`, chipClass: "bg-[var(--yellow)] text-black", overdue: false };
  if (diffDays === 1)
    return { label: `Tomorrow · ${dateStr}`, chipClass: "bg-[var(--yellow)] text-black", overdue: false };
  if (diffDays < 0)
    return { label: `Overdue · ${dateStr}`, chipClass: "bg-[var(--pink)] text-white", overdue: true };
  if (diffDays <= 3)
    return { label: `${dateStr}`, chipClass: "bg-[var(--blue)] text-white", overdue: false };
  return { label: `${dateStr}`, chipClass: "bg-white text-black", overdue: false };
}

export function TaskRow({
  task,
  onToggle,
  onEdit,
  onDelete,
  onDuplicate,
}: {
  task: Task;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
}) {
  const ps = priorityStyles[task.priority];
  const due = dueInfo(task.dueDate);
  // Show the DONE stamp briefly when a task is marked complete.
  const [showStamp, setShowStamp] = useState(false);

  const handleToggle = () => {
    if (!task.done) {
      // About to be marked done → show the stamp.
      setShowStamp(true);
      window.setTimeout(() => setShowStamp(false), 1100);
    }
    onToggle();
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.16, ease: [0.2, 0.6, 0.2, 1] }}
      className={cn(
        "brutal-card brutal-press relative flex items-start gap-3 p-3 sm:items-center sm:gap-4 sm:p-4",
        task.done && "bg-neutral-100",
        due?.overdue && !task.done && "border-l-[6px] border-l-[var(--pink)]"
      )}
    >
      {/* DONE stamp overlay */}
      {showStamp && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
          <span className="animate-brutal-stamp font-display text-4xl uppercase tracking-tight text-[var(--pink)] [writing-mode:horizontal-tb] sm:text-5xl">
            <span className="border-4 border-[var(--pink)] px-3 py-1 [transform:rotate(-13deg)]">
              Done!
            </span>
          </span>
        </div>
      )}

      {/* Done toggle — a hard-shadow checkbox square */}
      <button
        type="button"
        onClick={handleToggle}
        aria-pressed={task.done}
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
              task.done ? "text-neutral-400 line-through" : "text-black"
            )}
          >
            {task.title}
          </span>
          <span className={cn("brutal-tag animate-brutal-pop", ps.tagClass)}>
            {ps.label}
          </span>
          {due && (
            <span
              className={cn(
                "brutal-tag inline-flex items-center gap-1 animate-brutal-pop",
                due.chipClass
              )}
            >
              <Clock className="size-3" />
              {due.label}
            </span>
          )}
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
      </div>

      {/* Actions */}
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={onDuplicate}
          aria-label="Duplicate task"
          className="brutal-btn flex size-9 items-center justify-center !px-0 shadow-brutal-xs"
        >
          <Copy className="size-4" />
        </button>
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
