"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Check,
  Pencil,
  Trash2,
  Copy,
  Clock,
  Tag,
  Calendar,
  Flag,
  FileText,
  Archive,
  Plus,
  ListChecks,
  Lock,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BrutalButton } from "@/components/brutalist";
import { cn } from "@/lib/utils";
import {
  PRIORITIES,
  tagColor,
  formatDuration,
  liveTrackedMs,
  isBlocked,
  type Priority,
  type Task,
} from "@/lib/types";

interface TaskDetailDrawerProps {
  task: Task | null;
  subtasks: Task[];
  allTasks: Task[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdate: (id: string, input: Partial<Task>) => Promise<void>;
  onToggle: (task: Task) => void;
  onDelete: (task: Task) => void;
  onDuplicate: (task: Task) => void;
  onArchive: (task: Task) => void;
  onCreateSubtask: (parentId: string, title: string) => Promise<void>;
  onTimerToggle: (task: Task) => void;
  onResetTimer: (id: string) => void;
  onSetBlockedBy: (id: string, blockedBy: string[]) => Promise<void>;
  onTagClick?: (tag: string) => void;
}

function formatFullDate(iso: string | null): string {
  if (!iso) return "No due date";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "No due date";
  return d.toLocaleDateString(undefined, {
    weekday: "short",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function formatCreated(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function TaskDetailDrawer({
  task,
  subtasks,
  allTasks,
  open,
  onOpenChange,
  onUpdate,
  onToggle,
  onDelete,
  onDuplicate,
  onArchive,
  onCreateSubtask,
  onTimerToggle,
  onResetTimer,
  onSetBlockedBy,
  onTagClick,
}: TaskDetailDrawerProps) {
  const [editTitle, setEditTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState("");
  const [editDesc, setEditDesc] = useState(false);
  const [descDraft, setDescDraft] = useState("");
  const [newSubtask, setNewSubtask] = useState("");
  const [, setTick] = useState(0);

  // Live timer tick.
  useEffect(() => {
    if (!task?.timerStartedAt) return;
    const interval = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(interval);
  }, [task?.timerStartedAt]);

  // Sync drafts when the displayed task changes.
  useEffect(() => {
    if (!task) return;
    /* eslint-disable react-hooks/set-state-in-effect */
    setTitleDraft(task.title);
    setDescDraft(task.description ?? "");
    setEditTitle(false);
    setEditDesc(false);
    setNewSubtask("");
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [task?.id]);

  const saveTitle = async () => {
    if (!task) return;
    const t = titleDraft.trim();
    if (!t) {
      setTitleDraft(task.title);
      setEditTitle(false);
      return;
    }
    await onUpdate(task.id, { title: t });
    setEditTitle(false);
  };

  const saveDesc = async () => {
    if (!task) return;
    await onUpdate(task.id, {
      description: descDraft.trim() || null,
    });
    setEditDesc(false);
  };

  return (
    <AnimatePresence>
      {open && task && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm"
            onClick={() => onOpenChange(false)}
          />

          {/* Drawer */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.22, ease: [0.2, 0.6, 0.2, 1] }}
            className="brutal-card fixed right-0 top-0 z-[71] flex h-screen w-full max-w-md flex-col overflow-y-auto rounded-none border-l-2 border-border"
            role="dialog"
            aria-label="Task details"
          >
            {/* Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b-2 border-border bg-[var(--yellow)] px-5 py-4">
              <span className="font-display text-sm uppercase tracking-[0.2em] text-black">
                Task Details
              </span>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                aria-label="Close drawer"
                className="brutal-btn flex size-8 items-center justify-center !px-0 shadow-brutal-xs"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="flex flex-col gap-5 p-5">
              {/* Title (inline editable) */}
              <section>
                <div className="mb-1.5 flex items-center gap-1.5">
                  <FileText className="size-3.5 text-muted-foreground" />
                  <span className="font-display text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                    Title
                  </span>
                </div>
                {editTitle ? (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={titleDraft}
                      onChange={(e) => setTitleDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") saveTitle();
                        if (e.key === "Escape") {
                          setTitleDraft(task.title);
                          setEditTitle(false);
                        }
                      }}
                      autoFocus
                      className="brutal-input h-10 flex-1 px-3 text-sm font-bold"
                    />
                    <BrutalButton size="sm" variant="primary" onClick={saveTitle}>
                      <Check className="size-3.5" />
                    </BrutalButton>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setEditTitle(true)}
                    className={cn(
                      "font-display text-xl uppercase leading-tight tracking-tight text-left hover:underline decoration-2 underline-offset-2",
                      task.done && "text-muted-foreground line-through"
                    )}
                  >
                    {task.title}
                  </button>
                )}
              </section>

              {/* Status toggle */}
              <section className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggle(task)}
                  aria-pressed={task.done}
                  className={cn(
                    "brutal-btn flex items-center gap-2 px-3 py-2 text-xs shadow-brutal-xs",
                    task.done ? "brutal-btn-primary" : ""
                  )}
                >
                  <Check className="size-3.5" strokeWidth={3} />
                  {task.done ? "Completed" : "Mark Done"}
                </button>
              </section>

              {/* Priority */}
              <section>
                <div className="mb-1.5 flex items-center gap-1.5">
                  <Flag className="size-3.5 text-muted-foreground" />
                  <span className="font-display text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                    Priority
                  </span>
                </div>
                <Select
                  value={task.priority}
                  onValueChange={async (v) =>
                    onUpdate(task.id, { priority: v as Priority })
                  }
                >
                  <SelectTrigger className="brutal-input h-10 w-full px-3 text-sm font-bold uppercase tracking-wider shadow-brutal-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-none border-2 border-border shadow-brutal-lg">
                    {PRIORITIES.map((p) => (
                      <SelectItem
                        key={p}
                        value={p}
                        className="rounded-none uppercase tracking-wider"
                      >
                        {p}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </section>

              {/* Due date */}
              <section>
                <div className="mb-1.5 flex items-center gap-1.5">
                  <Calendar className="size-3.5 text-muted-foreground" />
                  <span className="font-display text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                    Due Date
                  </span>
                </div>
                <input
                  type="date"
                  value={
                    task.dueDate
                      ? new Date(task.dueDate).toISOString().slice(0, 10)
                      : ""
                  }
                  onChange={async (e) =>
                    onUpdate(task.id, {
                      dueDate: e.target.value
                        ? new Date(e.target.value).toISOString()
                        : null,
                    })
                  }
                  className="brutal-input h-10 w-full px-3 text-sm shadow-brutal-xs"
                />
                <p className="mt-1 text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                  {formatFullDate(task.dueDate)}
                </p>
              </section>

              {/* Tags */}
              {task.tags.length > 0 && (
                <section>
                  <div className="mb-1.5 flex items-center gap-1.5">
                    <Tag className="size-3.5 text-muted-foreground" />
                    <span className="font-display text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                      Tags
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {task.tags.map((tag) => {
                      const c = tagColor(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => onTagClick?.(tag)}
                          className={cn("brutal-tag", c.bg, c.text)}
                        >
                          #{tag}
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Description (inline editable) */}
              <section>
                <div className="mb-1.5 flex items-center gap-1.5">
                  <FileText className="size-3.5 text-muted-foreground" />
                  <span className="font-display text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                    Description
                  </span>
                </div>
                {editDesc ? (
                  <div className="flex flex-col gap-2">
                    <textarea
                      value={descDraft}
                      onChange={(e) => setDescDraft(e.target.value)}
                      rows={4}
                      autoFocus
                      className="brutal-input w-full resize-none px-3 py-2 text-sm"
                    />
                    <div className="flex gap-2">
                      <BrutalButton size="sm" variant="primary" onClick={saveDesc}>
                        <Check className="size-3.5" />
                        Save
                      </BrutalButton>
                      <BrutalButton
                        size="sm"
                        onClick={() => {
                          setDescDraft(task.description ?? "");
                          setEditDesc(false);
                        }}
                      >
                        Cancel
                      </BrutalButton>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setEditDesc(true)}
                    className="brutal-input w-full px-3 py-2 text-left text-sm font-medium text-foreground hover:cursor-text"
                  >
                    {task.description || (
                      <span className="text-muted-foreground">
                        Click to add a description…
                      </span>
                    )}
                  </button>
                )}
              </section>

              {/* Metadata */}
              <section className="brutal-card p-3">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                  <Clock className="size-3" />
                  Created {formatCreated(task.createdAt)}
                </div>
              </section>

              {/* Time tracking */}
              <section>
                <div className="mb-2 flex items-center gap-1.5">
                  <Clock className="size-3.5 text-muted-foreground" />
                  <span className="font-display text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                    Time Tracking
                  </span>
                </div>
                <div className="brutal-card flex items-center justify-between p-3 shadow-brutal-xs">
                  <span
                    className={cn(
                      "font-display text-2xl tabular-nums",
                      task.timerStartedAt && "text-[var(--pink)] animate-brutal-blink"
                    )}
                  >
                    {task ? formatDuration(liveTrackedMs(task)) : "0:00"}
                  </span>
                  <div className="flex gap-2">
                    <BrutalButton
                      size="sm"
                      variant={task.timerStartedAt ? "danger" : "primary"}
                      onClick={() => onTimerToggle(task)}
                    >
                      {task.timerStartedAt ? "Stop" : "Start"}
                    </BrutalButton>
                    <BrutalButton
                      size="sm"
                      onClick={() => onResetTimer(task.id)}
                      disabled={task.trackedMs === 0 && !task.timerStartedAt}
                    >
                      Reset
                    </BrutalButton>
                  </div>
                </div>
              </section>

              {/* Dependencies */}
              <section>
                <div className="mb-2 flex items-center gap-1.5">
                  <Lock className="size-3.5 text-muted-foreground" />
                  <span className="font-display text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                    Blocked By
                  </span>
                  {isBlocked(task, allTasks) && (
                    <span className="brutal-tag bg-foreground text-background">
                      Blocked
                    </span>
                  )}
                </div>
                <div className="space-y-1.5">
                  {allTasks
                    .filter(
                      (t) =>
                        t.id !== task.id &&
                        !t.parentId &&
                        !t.archived
                    )
                    .slice(0, 8)
                    .map((dep) => {
                      const checked = task.blockedBy.includes(dep.id);
                      return (
                        <label
                          key={dep.id}
                          className="flex cursor-pointer items-center gap-2"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={async (e) => {
                              const next = e.target.checked
                                ? [...task.blockedBy, dep.id]
                                : task.blockedBy.filter((id) => id !== dep.id);
                              await onSetBlockedBy(task.id, next);
                            }}
                            className="brutal-check"
                          />
                          <span
                            className={cn(
                              "text-sm font-medium",
                              dep.done && "text-muted-foreground line-through"
                            )}
                          >
                            {dep.title}
                          </span>
                          {dep.done && (
                            <span className="brutal-tag bg-[var(--yellow)] text-black">
                              ✓
                            </span>
                          )}
                        </label>
                      );
                    })}
                </div>
              </section>

              {/* Subtasks */}
              <section>
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <ListChecks className="size-3.5 text-muted-foreground" />
                    <span className="font-display text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                      Subtasks
                    </span>
                  </div>
                  {subtasks.length > 0 && (
                    <div className="flex items-center gap-2">
                      <span className="font-display text-[10px] text-muted-foreground">
                        {subtasks.filter((s) => s.done).length}/{subtasks.length} done
                      </span>
                      <div className="h-2 w-20 border-2 border-border bg-card">
                        <div
                          className="h-full bg-[var(--yellow)] transition-all duration-300"
                          style={{
                            width: `${(subtasks.filter((s) => s.done).length / subtasks.length) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Subtask list */}
                {subtasks.length > 0 && (
                  <div className="mb-2 space-y-2">
                    {subtasks.map((st) => (
                      <div
                        key={st.id}
                        className="brutal-card flex items-center gap-2 p-2 shadow-brutal-xs"
                      >
                        <button
                          type="button"
                          onClick={() => onToggle(st)}
                          aria-label={st.done ? "Mark subtask active" : "Mark subtask done"}
                          aria-pressed={st.done}
                          className={cn(
                            "flex size-6 shrink-0 items-center justify-center border-2 border-border",
                            st.done ? "bg-[var(--yellow)]" : "bg-card"
                          )}
                        >
                          {st.done && <Check className="size-3.5" strokeWidth={3} />}
                        </button>
                        <span
                          className={cn(
                            "flex-1 text-sm font-medium",
                            st.done ? "text-muted-foreground line-through" : "text-foreground"
                          )}
                        >
                          {st.title}
                        </span>
                        <button
                          type="button"
                          onClick={() => onDelete(st)}
                          aria-label="Delete subtask"
                          className="text-muted-foreground hover:text-[var(--pink)]"
                        >
                          <X className="size-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Add subtask */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newSubtask}
                    onChange={(e) => setNewSubtask(e.target.value)}
                    onKeyDown={async (e) => {
                      if (e.key === "Enter" && newSubtask.trim() && task) {
                        await onCreateSubtask(task.id, newSubtask.trim());
                        setNewSubtask("");
                      }
                    }}
                    placeholder="Add a subtask…"
                    className="brutal-input h-9 flex-1 px-3 text-sm shadow-brutal-xs"
                  />
                  <BrutalButton
                    size="sm"
                    variant="primary"
                    onClick={async () => {
                      if (newSubtask.trim() && task) {
                        await onCreateSubtask(task.id, newSubtask.trim());
                        setNewSubtask("");
                      }
                    }}
                    disabled={!newSubtask.trim()}
                  >
                    <Plus className="size-3.5" />
                  </BrutalButton>
                </div>
              </section>

              {/* Actions */}
              <section className="flex flex-wrap gap-2 border-t-2 border-border pt-4">
                <BrutalButton
                  size="sm"
                  variant="primary"
                  onClick={() => onDuplicate(task)}
                >
                  <Copy className="size-3.5" />
                  Duplicate
                </BrutalButton>
                <BrutalButton
                  size="sm"
                  onClick={() => onArchive(task)}
                >
                  <Archive className="size-3.5" />
                  Archive
                </BrutalButton>
                <BrutalButton
                  size="sm"
                  variant="danger"
                  onClick={() => onDelete(task)}
                >
                  <Trash2 className="size-3.5" />
                  Delete
                </BrutalButton>
              </section>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
