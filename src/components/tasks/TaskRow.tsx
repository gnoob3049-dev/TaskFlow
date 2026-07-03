"use client";

import { useState, useEffect } from "react";
import { Check, Pencil, Trash2, Clock, Copy, Archive, GripVertical, ListChecks, Play, Square, Lock, Repeat } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { Priority, Task } from "@/lib/types";
import { tagColor, formatDuration, liveTrackedMs, isBlocked } from "@/lib/types";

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
  return { label: `${dateStr}`, chipClass: "bg-card text-foreground", overdue: false };
}

export function TaskRow({
  task,
  onToggle,
  onEdit,
  onDelete,
  onDuplicate,
  onArchive,
  onTimerToggle,
  allTasks = [],
  selectMode = false,
  selected = false,
  onSelectToggle,
  onTagClick,
  activeTag,
  onOpenDetail,
  subtaskCount = 0,
  subtaskDone = 0,
  dragHandleProps,
  isDragging = false,
}: {
  task: Task;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onArchive: () => void;
  onTimerToggle?: () => void;
  allTasks?: Task[];
  selectMode?: boolean;
  selected?: boolean;
  onSelectToggle?: () => void;
  onTagClick?: (tag: string) => void;
  activeTag?: string | null;
  onOpenDetail?: () => void;
  subtaskCount?: number;
  subtaskDone?: number;
  dragHandleProps?: Record<string, unknown>;
  isDragging?: boolean;
}) {
  const ps = priorityStyles[task.priority];
  const due = dueInfo(task.dueDate);
  const blocked = isBlocked(task, allTasks);
  // Show the DONE stamp briefly when a task is marked complete.
  const [showStamp, setShowStamp] = useState(false);
  // Live timer tick.
  const [, setTick] = useState(0);
  useEffect(() => {
    if (!task.timerStartedAt) return;
    const interval = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(interval);
  }, [task.timerStartedAt]);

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
        task.done && "bg-muted",
        due?.overdue && !task.done && "border-l-[6px] border-l-[var(--pink)]",
        isDragging && "opacity-60 shadow-brutal-lg ring-2 ring-[var(--blue)]"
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

      {/* Drag handle (only when reorderable + not in select mode) */}
      {dragHandleProps && !selectMode && (
        <button
          type="button"
          aria-label="Drag to reorder"
          className="mt-0.5 flex size-7 shrink-0 cursor-grab items-center justify-center text-muted-foreground hover:text-foreground active:cursor-grabbing sm:mt-0"
          {...dragHandleProps}
        >
          <GripVertical className="size-4" />
        </button>
      )}

      {/* Selection checkbox (only in select mode) */}
      {selectMode && (
        <input
          type="checkbox"
          checked={selected}
          onChange={onSelectToggle}
          aria-label={`Select ${task.title}`}
          className="brutal-check mt-0.5 sm:mt-0"
        />
      )}

      {/* Done toggle — a hard-shadow checkbox square */}
      <button
        type="button"
        onClick={handleToggle}
        aria-pressed={task.done}
        aria-label={task.done ? "Mark as active" : "Mark as complete"}
        className={cn(
          "mt-0.5 flex size-9 shrink-0 items-center justify-center border-2 border-border shadow-brutal-xs transition-colors sm:mt-0",
          task.done ? "bg-[var(--yellow)]" : "bg-card hover:bg-muted"
        )}
      >
        {task.done && <Check className="size-5" strokeWidth={3} />}
      </button>

      {/* Main content */}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenDetail?.();
            }}
            className={cn(
              "font-display text-base uppercase tracking-tight text-left hover:underline decoration-2 underline-offset-2 sm:text-lg",
              task.done ? "text-muted-foreground line-through" : "text-foreground"
            )}
          >
            {task.title}
          </button>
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
          {task.tags.map((tag) => {
            const c = tagColor(tag);
            const isActive = activeTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onTagClick?.(tag);
                }}
                aria-pressed={isActive}
                aria-label={`Filter by tag ${tag}`}
                className={cn(
                  "brutal-tag animate-brutal-pop transition-all",
                  c.bg,
                  c.text,
                  isActive && "ring-2 ring-[var(--blue)] ring-offset-2 ring-offset-card"
                )}
              >
                #{tag}
              </button>
            );
          })}
          {subtaskCount > 0 && (
            <span className="brutal-tag inline-flex items-center gap-1 bg-muted text-foreground">
              <ListChecks className="size-3" />
              {subtaskDone}/{subtaskCount}
            </span>
          )}
          {blocked && (
            <span className="brutal-tag inline-flex items-center gap-1 bg-foreground text-background">
              <Lock className="size-3" />
              Blocked
            </span>
          )}
          {(task.trackedMs > 0 || task.timerStartedAt) && (
            <span
              className={cn(
                "brutal-tag inline-flex items-center gap-1 tabular-nums",
                task.timerStartedAt
                  ? "bg-[var(--pink)] text-white animate-brutal-blink"
                  : "bg-muted text-foreground"
              )}
            >
              <Clock className="size-3" />
              {formatDuration(liveTrackedMs(task))}
            </span>
          )}
          {task.recurrence !== "none" && (
            <span className="brutal-tag inline-flex items-center gap-1 bg-[var(--mint)] text-black capitalize">
              <Repeat className="size-3" />
              {task.recurrence}
            </span>
          )}
        </div>

        {/* Subtask progress bar */}
        {subtaskCount > 0 && (
          <div className="mt-1.5 flex items-center gap-2">
            <div className="h-2 flex-1 max-w-[120px] border-2 border-border bg-card">
              <div
                className="h-full bg-[var(--yellow)] transition-all duration-300"
                style={{
                  width: `${subtaskCount === 0 ? 0 : (subtaskDone / subtaskCount) * 100}%`,
                }}
              />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              {subtaskCount === subtaskDone && subtaskCount > 0 ? "✓ All done" : `${Math.round((subtaskDone / subtaskCount) * 100)}%`}
            </span>
          </div>
        )}

        {task.description && (
          <p
            className={cn(
              "mt-1.5 line-clamp-2 text-sm font-medium",
              task.done ? "text-muted-foreground/50 line-through" : "text-muted-foreground"
            )}
          >
            {task.description}
          </p>
        )}
      </div>

      {/* Actions */}
      <div className="flex shrink-0 items-center gap-2">
        {onTimerToggle && !task.done && (
          <button
            type="button"
            onClick={onTimerToggle}
            aria-label={task.timerStartedAt ? "Stop timer" : "Start timer"}
            aria-pressed={Boolean(task.timerStartedAt)}
            className={cn(
              "brutal-btn flex size-9 items-center justify-center !px-0 shadow-brutal-xs",
              task.timerStartedAt && "brutal-btn-danger"
            )}
          >
            {task.timerStartedAt ? (
              <Square className="size-4" />
            ) : (
              <Play className="size-4" />
            )}
          </button>
        )}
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
          onClick={onArchive}
          aria-label="Archive task"
          className="brutal-btn flex size-9 items-center justify-center !px-0 shadow-brutal-xs"
        >
          <Archive className="size-4" />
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
