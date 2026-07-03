"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { BrutalButton } from "@/components/brutalist";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
  PRIORITIES,
  RECURRENCES,
  tagColor,
  type Priority,
  type Recurrence,
  type Task,
} from "@/lib/types";
import { X, Plus, Zap, Repeat } from "lucide-react";

/** Quick-add task templates. */
const TEMPLATES: {
  label: string;
  title: string;
  description?: string;
  priority: Priority;
  tags: string[];
}[] = [
  {
    label: "Bug Fix",
    title: "Fix ",
    description: "Reproduce, investigate, patch, and verify.",
    priority: "High",
    tags: ["bug"],
  },
  {
    label: "Meeting",
    title: "Prepare for meeting",
    description: "Agenda, attendees, pre-reads, action items.",
    priority: "Medium",
    tags: ["meeting"],
  },
  {
    label: "Review",
    title: "Review pull request",
    description: "Check logic, tests, style, and leave feedback.",
    priority: "Medium",
    tags: ["review"],
  },
  {
    label: "Docs",
    title: "Update documentation",
    description: "Update the relevant docs and examples.",
    priority: "Low",
    tags: ["docs"],
  },
  {
    label: "Ship",
    title: "Ship feature",
    description: "Final QA, changelog, deploy, announce.",
    priority: "High",
    tags: ["release"],
  },
  {
    label: "Idea",
    title: "Explore idea",
    description: "Research feasibility and sketch an approach.",
    priority: "Low",
    tags: ["idea"],
  },
];

interface TaskModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: Task | null;
  onSubmit: (input: {
    title: string;
    description?: string;
    dueDate?: string | null;
    priority: Priority;
    tags?: string[];
    recurrence?: Recurrence;
  }) => Promise<void>;
}

function toDateInputValue(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function TaskModal({
  open,
  onOpenChange,
  initial,
  onSubmit,
}: TaskModalProps) {
  const isEdit = Boolean(initial);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState<Priority>("Medium");
  const [recurrence, setRecurrence] = useState<Recurrence>("none");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setTitle(initial?.title ?? "");
      setDescription(initial?.description ?? "");
      setDueDate(toDateInputValue(initial?.dueDate ?? null));
      setPriority((initial?.priority as Priority) ?? "Medium");
      setRecurrence((initial?.recurrence as Recurrence) ?? "none");
      setTags(initial?.tags ?? []);
      setTagInput("");
      setError(null);
    }
  }, [open, initial]);

  const addTag = () => {
    const t = tagInput.trim();
    if (!t) return;
    if (tags.includes(t)) {
      setTagInput("");
      return;
    }
    if (tags.length >= 8) return;
    setTags((prev) => [...prev, t]);
    setTagInput("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Title is required.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim() || undefined,
        dueDate: dueDate ? new Date(dueDate).toISOString() : null,
        priority,
        tags,
        recurrence,
      });
      onOpenChange(false);
    } catch {
      // toast handled upstream
    } finally {
      setSubmitting(false);
    }
  };

  const applyTemplate = (tpl: (typeof TEMPLATES)[number]) => {
    setTitle(tpl.title);
    setDescription(tpl.description ?? "");
    setPriority(tpl.priority);
    setTags(tpl.tags);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="brutal-card max-w-lg gap-0 rounded-none border-2 border-border p-0"
        showCloseButton
      >
        <DialogHeader className="border-b-2 border-border bg-[var(--yellow)] px-5 py-4">
          <DialogTitle className="font-display text-xl uppercase tracking-tight text-black">
            {isEdit ? "Edit Task" : "New Task"}
          </DialogTitle>
          <DialogDescription className="text-xs font-bold uppercase tracking-widest text-black/70">
            {isEdit ? "Modify the details below." : "Add a new task to the board."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-5">
          {/* Quick templates (only on create, not edit) */}
          {!isEdit && (
            <div>
              <div className="mb-2 flex items-center gap-1.5">
                <Zap className="size-3.5 text-muted-foreground" />
                <span className="font-display text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                  Quick Templates
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {TEMPLATES.map((tpl) => {
                  const c = tagColor(tpl.tags[0] ?? tpl.label);
                  return (
                    <button
                      key={tpl.label}
                      type="button"
                      onClick={() => applyTemplate(tpl)}
                      className={cn(
                        "brutal-tag animate-brutal-pop border-2 border-border px-2.5 py-1.5 text-xs transition-all hover:translate-y-[-1px]",
                        c.bg,
                        c.text
                      )}
                    >
                      {tpl.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <Field label="Title" required>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Ship the Q3 report"
              autoFocus
              className="brutal-input h-11 w-full px-3 text-sm"
            />
          </Field>

          <Field label="Description">
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional notes…"
              rows={3}
              className="brutal-input w-full resize-none px-3 py-2 text-sm"
            />
          </Field>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Due date">
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="brutal-input h-11 w-full px-3 text-sm"
              />
            </Field>

            <Field label="Priority">
              <Select
                value={priority}
                onValueChange={(v) => setPriority(v as Priority)}
              >
                <SelectTrigger className="brutal-input h-11 w-full px-3 text-sm font-bold uppercase tracking-wider shadow-brutal-sm">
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
            </Field>
          </div>

          {/* Recurrence */}
          <Field label="Repeat">
            <div className="flex flex-wrap gap-2">
              {RECURRENCES.map((r) => {
                const active = recurrence === r;
                const labels: Record<Recurrence, string> = {
                  none: "None",
                  daily: "Daily",
                  weekly: "Weekly",
                  monthly: "Monthly",
                };
                return (
                  <button
                    key={r}
                    type="button"
                    aria-pressed={active}
                    data-active={active}
                    onClick={() => setRecurrence(r)}
                    className={cn(
                      "brutal-chip px-3 py-1.5 text-xs shadow-brutal-xs capitalize",
                      active && "shadow-none translate-x-[2px] translate-y-[2px]"
                    )}
                  >
                    {r !== "none" && <Repeat className="size-3" />}
                    {labels[r]}
                  </button>
                );
              })}
            </div>
          </Field>

          {/* Tags */}
          <Field label="Tags">
            <div className="brutal-input flex flex-wrap items-center gap-2 p-2">
              {tags.map((tag) => {
                const c = tagColor(tag);
                return (
                  <span
                    key={tag}
                    className={`brutal-tag animate-brutal-pop ${c.bg} ${c.text}`}
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => setTags((prev) => prev.filter((x) => x !== tag))}
                      aria-label={`Remove tag ${tag}`}
                      className="ml-0.5 inline-flex items-center justify-center"
                    >
                      <X className="size-3" strokeWidth={3} />
                    </button>
                  </span>
                );
              })}
              {tags.length < 8 && (
                <div className="flex items-center gap-1">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === ",") {
                        e.preventDefault();
                        addTag();
                      }
                      if (e.key === "Backspace" && !tagInput && tags.length > 0) {
                        setTags((prev) => prev.slice(0, -1));
                      }
                    }}
                    placeholder={tags.length === 0 ? "Add tag…" : ""}
                    className="h-7 min-w-[80px] flex-1 bg-transparent text-sm font-medium outline-none placeholder:text-muted-foreground"
                  />
                  {tagInput.trim() && (
                    <button
                      type="button"
                      onClick={addTag}
                      aria-label="Add tag"
                      className="brutal-btn flex size-6 items-center justify-center !px-0 shadow-brutal-xs"
                    >
                      <Plus className="size-3" />
                    </button>
                  )}
                </div>
              )}
            </div>
            <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              Press Enter or comma to add · max 8
            </p>
          </Field>

          {error && (
            <p className="brutal-tag bg-[var(--pink)] text-white">⚠ {error}</p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <BrutalButton
              type="button"
              variant="default"
              size="md"
              onClick={() => onOpenChange(false)}
              disabled={submitting}
            >
              Cancel
            </BrutalButton>
            <BrutalButton
              type="submit"
              variant="primary"
              size="md"
              disabled={submitting}
            >
              {submitting ? "Saving…" : isEdit ? "Save Changes" : "Add Task"}
            </BrutalButton>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span
        className={cn(
          "font-display text-[11px] uppercase tracking-[0.2em]",
          "text-foreground"
        )}
      >
        {label}
        {required ? " *" : ""}
      </span>
      {children}
    </label>
  );
}
