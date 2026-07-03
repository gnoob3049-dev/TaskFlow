"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Plus,
  Check,
  Trash2,
  Copy,
  Pencil,
  Download,
  Eraser,
  RefreshCw,
  CornerDownLeft,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Task } from "@/lib/types";

export interface CommandAction {
  id: string;
  label: string;
  hint?: string;
  icon: React.ComponentType<{ className?: string }>;
  shortcut?: string[];
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tasks: Task[];
  actions: CommandAction[];
  onToggleTask: (task: Task) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
  onDuplicateTask: (task: Task) => void;
}

type Item =
  | { type: "action"; action: CommandAction }
  | { type: "task"; task: Task };

export function CommandPalette({
  open,
  onOpenChange,
  tasks,
  actions,
  onToggleTask,
  onEditTask,
  onDeleteTask,
  onDuplicateTask,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Reset state when the palette opens (sync to the `open` prop).
  useEffect(() => {
    if (!open) return;
    /* eslint-disable react-hooks/set-state-in-effect */
    setQuery("");
    setActive(0);
    /* eslint-enable react-hooks/set-state-in-effect */
    requestAnimationFrame(() => inputRef.current?.focus());
  }, [open]);

  const items = useMemo<Item[]>(() => {
    const q = query.trim().toLowerCase();
    const actionItems: Item[] = actions
      .filter((a) => !q || a.label.toLowerCase().includes(q))
      .map((a) => ({ type: "action" as const, action: a }));
    const taskItems: Item[] = tasks
      .filter(
        (t) =>
          !q ||
          t.title.toLowerCase().includes(q) ||
          (t.description ?? "").toLowerCase().includes(q) ||
          t.tags.some((tag) => tag.toLowerCase().includes(q))
      )
      .slice(0, 6)
      .map((t) => ({ type: "task" as const, task: t }));
    return [...actionItems, ...taskItems];
  }, [query, actions, tasks]);

  // Keep active index in bounds (clamp during render, not in an effect)
  const safeActive = items.length === 0 ? 0 : Math.min(active, items.length - 1);

  const runItem = (item: Item) => {
    if (item.type === "action") {
      item.action.run();
    } else {
      onEditTask(item.task);
    }
    onOpenChange(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, items.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (items[safeActive]) runItem(items[safeActive]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      onOpenChange(false);
    }
  };

  // Scroll active item into view
  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(
      `[data-cmd-idx="${safeActive}"]`
    );
    el?.scrollIntoView({ block: "nearest" });
  }, [safeActive]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.12 }}
          className="fixed inset-0 z-[60] flex items-start justify-center bg-black/60 p-4 pt-[12vh] backdrop-blur-sm"
          onClick={() => onOpenChange(false)}
        >
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.2, 0.6, 0.2, 1] }}
            className="brutal-card w-full max-w-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="Command palette"
          >
            {/* Search input */}
            <div className="flex items-center gap-3 border-b-2 border-border px-4">
              <Search className="size-4 shrink-0 text-muted-foreground" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Search actions & tasks…"
                className="h-12 w-full bg-transparent text-sm font-medium outline-none placeholder:text-muted-foreground"
                aria-label="Command search"
              />
              <kbd className="kbd-hint shrink-0">Esc</kbd>
            </div>

            {/* Results */}
            <div
              ref={listRef}
              className="max-h-[55vh] overflow-y-auto p-2"
              role="listbox"
            >
              {items.length === 0 ? (
                <div className="px-3 py-8 text-center">
                  <p className="font-display text-sm uppercase tracking-wider text-muted-foreground">
                    No results for &ldquo;{query}&rdquo;
                  </p>
                </div>
              ) : (
                items.map((item, idx) => (
                  <CommandItem
                    key={
                      item.type === "action"
                        ? `a-${item.action.id}`
                        : `t-${item.task.id}`
                    }
                    idx={idx}
                    active={idx === safeActive}
                    onHover={() => setActive(idx)}
                    onRun={() => runItem(item)}
                    item={item}
                    onToggleTask={onToggleTask}
                    onEditTask={onEditTask}
                    onDeleteTask={onDeleteTask}
                    onDuplicateTask={onDuplicateTask}
                  />
                ))
              )}
            </div>

            {/* Footer hint */}
            <div className="flex items-center justify-between border-t-2 border-border bg-muted px-4 py-2">
              <div className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                <span className="flex items-center gap-1">
                  <kbd className="kbd-hint">↑</kbd>
                  <kbd className="kbd-hint">↓</kbd>
                  Navigate
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="kbd-hint">↵</kbd>
                  Select
                </span>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                {items.length} results
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function CommandItem({
  idx,
  active,
  onHover,
  onRun,
  item,
  onToggleTask,
  onEditTask,
  onDeleteTask,
  onDuplicateTask,
}: {
  idx: number;
  active: boolean;
  onHover: () => void;
  onRun: () => void;
  item: Item;
  onToggleTask: (t: Task) => void;
  onEditTask: (t: Task) => void;
  onDeleteTask: (t: Task) => void;
  onDuplicateTask: (t: Task) => void;
}) {
  if (item.type === "action") {
    const Icon = item.action.icon;
    return (
      <button
        type="button"
        data-cmd-idx={idx}
        role="option"
        aria-selected={active}
        onMouseEnter={onHover}
        onClick={onRun}
        className={cn(
          "flex w-full items-center gap-3 border-2 px-3 py-2.5 text-left transition-colors",
          active
            ? "border-border bg-[var(--yellow)] text-black"
            : "border-transparent bg-transparent text-foreground hover:bg-muted"
        )}
      >
        <Icon className="size-4 shrink-0" />
        <span className="flex-1 font-display text-sm uppercase tracking-tight">
          {item.action.label}
        </span>
        {item.action.shortcut && (
          <span className="flex items-center gap-1">
            {item.action.shortcut.map((k) => (
              <kbd key={k} className="kbd-hint">
                {k}
              </kbd>
            ))}
          </span>
        )}
      </button>
    );
  }

  // Task item
  const t = item.task;
  return (
    <div
      data-cmd-idx={idx}
      role="option"
      aria-selected={active}
      onMouseEnter={onHover}
      className={cn(
        "flex items-center gap-3 border-2 px-3 py-2.5 transition-colors",
        active
          ? "border-border bg-[var(--yellow)] text-black"
          : "border-transparent bg-transparent text-foreground hover:bg-muted"
      )}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggleTask(t);
        }}
        aria-label={t.done ? "Mark as active" : "Mark as complete"}
        className={cn(
          "flex size-6 shrink-0 items-center justify-center border-2 border-current",
          t.done ? "bg-current" : "bg-transparent"
        )}
      >
        {t.done && <Check className="size-3" strokeWidth={3} />}
      </button>
      <button
        type="button"
        onClick={onRun}
        className="min-w-0 flex-1 text-left"
      >
        <span
          className={cn(
            "block truncate font-display text-sm uppercase tracking-tight",
            t.done && "line-through opacity-60"
          )}
        >
          {t.title}
        </span>
        {t.tags.length > 0 && (
          <span className="mt-0.5 flex flex-wrap gap-1">
            {t.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className={cn(
                  "text-[9px] font-bold uppercase tracking-wider opacity-70",
                  active ? "text-black" : "text-muted-foreground"
                )}
              >
                #{tag}
              </span>
            ))}
          </span>
        )}
      </button>
      {active && (
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDuplicateTask(t);
            }}
            aria-label="Duplicate task"
            className="flex size-6 items-center justify-center border-2 border-current"
          >
            <Copy className="size-3" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onEditTask(t);
            }}
            aria-label="Edit task"
            className="flex size-6 items-center justify-center border-2 border-current"
          >
            <Pencil className="size-3" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDeleteTask(t);
            }}
            aria-label="Delete task"
            className="flex size-6 items-center justify-center border-2 border-current"
          >
            <Trash2 className="size-3" />
          </button>
        </div>
      )}
      {active && (
        <CornerDownLeft className="size-3 shrink-0 opacity-50" />
      )}
    </div>
  );
}
