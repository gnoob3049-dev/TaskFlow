"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { FlapButton } from "@/components/solari/FlapButton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { PRIORITIES, type Priority, type Task } from "@/lib/types";

interface TaskModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: Task | null;
  onSubmit: (input: {
    title: string;
    description?: string;
    dueDate?: string | null;
    priority: Priority;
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
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setTitle(initial?.title ?? "");
      setDescription(initial?.description ?? "");
      setDueDate(toDateInputValue(initial?.dueDate ?? null));
      setPriority((initial?.priority as Priority) ?? "Medium");
      setError(null);
    }
  }, [open, initial]);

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
      });
      onOpenChange(false);
    } catch {
      // toast handled upstream
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="solari-panel max-w-lg gap-0 rounded-md p-0"
        showCloseButton
      >
        <DialogHeader className="border-b border-[#333] px-5 py-4">
          <DialogTitle className="amber-glow text-lg uppercase tracking-[0.15em]">
            {isEdit ? "Edit Flap Entry" : "New Departure Entry"}
          </DialogTitle>
          <DialogDescription className="amber-muted text-xs uppercase tracking-widest">
            {isEdit
              ? "Modify the task details below."
              : "Log a new task to the board."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-5">
          <Field label="Title" required>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Ship the Q3 report"
              autoFocus
              className="solari-input h-10 w-full px-3 text-sm"
            />
          </Field>

          <Field label="Description">
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional notes…"
              rows={3}
              className="solari-input w-full resize-none px-3 py-2 text-sm"
            />
          </Field>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Due date">
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="solari-input h-10 w-full px-3 text-sm"
              />
            </Field>

            <Field label="Priority">
              <Select
                value={priority}
                onValueChange={(v) => setPriority(v as Priority)}
              >
                <SelectTrigger className="solari-input h-10 w-full px-3 text-sm uppercase tracking-wider">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="solari-panel border-[#333]">
                  {PRIORITIES.map((p) => (
                    <SelectItem
                      key={p}
                      value={p}
                      className="uppercase tracking-wider text-amber focus:bg-[#2a2110] focus:text-amber"
                    >
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </div>

          {error && (
            <p className="text-sm text-[#e88a6a] amber-glow">{error}</p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <FlapButton
              type="button"
              variant="default"
              size="md"
              onClick={() => onOpenChange(false)}
              disabled={submitting}
            >
              Cancel
            </FlapButton>
            <FlapButton
              type="submit"
              variant="primary"
              size="md"
              disabled={submitting}
            >
              {submitting
                ? "Saving…"
                : isEdit
                  ? "Save Changes"
                  : "Add to Board"}
            </FlapButton>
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
          "text-xs uppercase tracking-[0.2em]",
          required ? "text-amber" : "amber-muted"
        )}
      >
        {label}
        {required ? " *" : ""}
      </span>
      {children}
    </label>
  );
}
