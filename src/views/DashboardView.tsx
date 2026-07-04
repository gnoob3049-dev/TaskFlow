"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Plus,
  LogOut,
  RefreshCw,
  Search,
  Download,
  Eraser,
  Keyboard,
  Check,
  Trash2,
  BarChart3,
  Archive,
  RotateCcw,
  HelpCircle,
} from "lucide-react";
import {
  BrutalBackground,
  BrutalCard,
  BrutalDivider,
  BrutalButton,
  BrutalHeading,
} from "@/components/brutalist";
import { ThemeToggle } from "@/components/brutalist/ThemeToggle";
import { SummaryCards } from "@/components/tasks/SummaryCards";
import {
  FilterBar,
  type PriorityFilter,
  type StatusFilter,
} from "@/components/tasks/FilterBar";
import { SortBar, type SortKey } from "@/components/tasks/SortBar";
import { TaskRow } from "@/components/tasks/TaskRow";
import { SortableTaskList } from "@/components/tasks/SortableTaskList";
import { TaskModal } from "@/components/tasks/TaskModal";
import { ConfirmDeleteDialog } from "@/components/tasks/ConfirmDeleteDialog";
import { ConfirmClearDialog } from "@/components/tasks/ConfirmClearDialog";
import {
  CommandPalette,
  type CommandAction,
} from "@/components/tasks/CommandPalette";
import { TaskDetailDrawer } from "@/components/tasks/TaskDetailDrawer";
import { StatsView } from "@/components/tasks/StatsView";
import { FeatureHints } from "@/components/tasks/FeatureHints";
import { useAuth } from "@/context/AuthContext";
import { useTasks } from "@/hooks/use-tasks";
import { CheckSquare, Square, X } from "lucide-react";
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts";
import { useDueDateNotifications } from "@/hooks/use-due-date-notifications";
import { downloadTasksCsv } from "@/lib/csv";
import { taskApi } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import type { Priority, Task } from "@/lib/types";

const priorityRank: Record<Priority, number> = { High: 0, Medium: 1, Low: 2 };

export function DashboardView() {
  const { user, logout } = useAuth();
  const {
    tasks,
    loading,
    refresh,
    createTask,
    updateTask,
    toggleDone,
    deleteTask,
    duplicateTask,
    clearCompleted,
    bulkSetDone,
    bulkDelete,
    archiveTask,
    restoreTask,
    createSubtask,
    reorderTasks,
    bulkArchive,
    startTimer,
    stopTimer,
    resetTimer,
    setBlockedBy,
  } = useTasks(true);
  const { toast } = useToast();

  // Fire due-date notifications for tasks due today or overdue.
  useDueDateNotifications(tasks, true);

  const [status, setStatus] = useState<StatusFilter>("all");
  const [priority, setPriority] = useState<PriorityFilter>("all");
  const [sort, setSort] = useState<SortKey>("manual");
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [deleting, setDeleting] = useState<Task | null>(null);
  const [clearing, setClearing] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [detailTaskId, setDetailTaskId] = useState<string | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const [archivedTasks, setArchivedTasks] = useState<Task[]>([]);
  const [archivedLoading, setArchivedLoading] = useState(false);

  // Fetch archived tasks when the archive view is opened.
  useEffect(() => {
    if (!showArchived) return;
    let cancelled = false;
    setArchivedLoading(true);
    taskApi
      .list(true)
      .then((data) => {
        if (!cancelled) {
          setArchivedTasks(data.filter((t) => t.archived && !t.parentId));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setArchivedLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [showArchived]);

  // Keep the detail drawer's task in sync with the latest data.
  const detailTask = useMemo(
    () => (detailTaskId ? tasks.find((t) => t.id === detailTaskId) ?? null : null),
    [detailTaskId, tasks]
  );

  // Subtasks for the currently-open detail drawer.
  const detailSubtasks = useMemo(
    () => (detailTaskId ? tasks.filter((t) => t.parentId === detailTaskId) : []),
    [detailTaskId, tasks]
  );

  // Top-level tasks only (exclude subtasks) for the main board.
  const topLevelTasks = useMemo(
    () => tasks.filter((t) => !t.parentId),
    [tasks]
  );

  const searchRef = useRef<HTMLInputElement>(null);
  const focusSearch = useCallback(() => {
    searchRef.current?.focus();
    searchRef.current?.select();
  }, []);

  const stats = useMemo(() => {
    const total = topLevelTasks.length;
    const completed = topLevelTasks.filter((t) => t.done).length;
    const active = total - completed;
    const overdue = topLevelTasks.filter(
      (t) => !t.done && t.dueDate && new Date(t.dueDate).getTime() < Date.now()
    ).length;
    return { total, active, completed, overdue };
  }, [topLevelTasks]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = topLevelTasks
      .filter((t) => {
        if (status === "active") return !t.done;
        if (status === "completed") return t.done;
        return true;
      })
      .filter((t) => (priority === "all" ? true : t.priority === priority))
      .filter((t) =>
        activeTag ? t.tags.includes(activeTag) : true
      )
      .filter((t) =>
        q
          ? t.title.toLowerCase().includes(q) ||
            (t.description ?? "").toLowerCase().includes(q)
          : true
      );

    const sorter = (a: Task, b: Task): number => {
      // Always keep active before completed within the same sort.
      if (a.done !== b.done) return a.done ? 1 : -1;

      switch (sort) {
        case "manual":
          return a.order - b.order;
        case "created-desc":
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case "created-asc":
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case "due-asc": {
          const ad = a.dueDate ? new Date(a.dueDate).getTime() : Infinity;
          const bd = b.dueDate ? new Date(b.dueDate).getTime() : Infinity;
          return ad - bd;
        }
        case "priority-desc":
          return priorityRank[a.priority] - priorityRank[b.priority];
        case "alpha-asc":
          return a.title.localeCompare(b.title);
        default:
          return 0;
      }
    };
    return list.sort(sorter);
  }, [topLevelTasks, status, priority, query, sort, activeTag]);

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };
  const openEdit = (task: Task) => {
    setEditing(task);
    setModalOpen(true);
  };
  const openDetail = (task: Task) => {
    setDetailTaskId(task.id);
    setDetailOpen(true);
  };
  const handleTagClick = (tag: string) => {
    setActiveTag((prev) => (prev === tag ? null : tag));
  };

  const handleRestore = async (id: string) => {
    await restoreTask(id);
    setArchivedTasks((prev) => prev.filter((t) => t.id !== id));
    // Reload the board to include the restored task.
    await refresh();
  };
  const handleArchiveDelete = async (id: string) => {
    await deleteTask(id);
    setArchivedTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const handleSubmit = async (input: {
    title: string;
    description?: string;
    dueDate?: string | null;
    priority: Task["priority"];
    tags?: string[];
    recurrence?: Task["recurrence"];
  }) => {
    if (editing) {
      await updateTask(editing.id, input);
    } else {
      await createTask(input);
    }
  };

  const handleClearCompleted = async () => {
    setClearing(false);
    try {
      await clearCompleted();
    } catch {
      /* toast handled in hook */
    }
  };

  const handleExport = () => {
    if (tasks.length === 0) {
      toast({ title: "Nothing to export", description: "You have no tasks." });
      return;
    }
    downloadTasksCsv(tasks);
    toast({ title: "Exported", description: `${tasks.length} tasks → CSV` });
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAllFiltered = () => {
    setSelectedIds(new Set(filtered.map((t) => t.id)));
  };

  const exitSelectMode = () => {
    setSelectMode(false);
    setSelectedIds(new Set());
  };

  const handleBulkComplete = async () => {
    const ids = Array.from(selectedIds);
    await bulkSetDone(ids, true);
    exitSelectMode();
  };

  const handleBulkDelete = async () => {
    const ids = Array.from(selectedIds);
    await bulkDelete(ids);
    exitSelectMode();
  };

  const handleBulkArchive = async () => {
    const ids = Array.from(selectedIds);
    await bulkArchive(ids);
    exitSelectMode();
  };

  const handleReorder = async (orderedIds: string[]) => {
    setSort("manual");
    await reorderTasks(orderedIds);
  };

  const handleTimerToggle = (task: Task) => {
    if (task.timerStartedAt) {
      stopTimer(task.id);
    } else {
      startTimer(task.id);
    }
  };

  // Cmd/Ctrl+K toggles the command palette
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((p) => !p);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const commandActions: CommandAction[] = useMemo(
    () => [
      { id: "new", label: "New Task", icon: Plus, shortcut: ["N"], run: openCreate },
      { id: "refresh", label: "Refresh Tasks", icon: RefreshCw, shortcut: ["R"], run: () => refresh() },
      { id: "export", label: "Export CSV", icon: Download, shortcut: ["E"], run: handleExport },
      {
        id: "clear",
        label: "Clear Completed",
        icon: Eraser,
        shortcut: ["C"],
        run: () => {
          if (stats.completed > 0) setClearing(true);
        },
      },
      { id: "search", label: "Focus Search", icon: Search, shortcut: ["/"], run: focusSearch },
    ],
    [stats.completed]
  );

  useKeyboardShortcuts({
    onNew: openCreate,
    onSearch: focusSearch,
    onEscape: () => {
      setModalOpen(false);
      setDeleting(null);
      setClearing(false);
      setShowShortcuts(false);
      setPaletteOpen(false);
      if (selectMode) exitSelectMode();
    },
    onClearCompleted: () => {
      if (stats.completed > 0) setClearing(true);
    },
    onExport: handleExport,
    onRefresh: () => refresh(),
  });

  const hasCompleted = stats.completed > 0;
  const selectedCount = selectedIds.size;

  return (
    <BrutalBackground className="flex min-h-screen flex-col">
      {/* Header */}
      <header className="border-b-2 border-border bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-8">
          <div className="flex min-w-0 items-center gap-2">
            <span className="flex size-8 shrink-0 items-center justify-center border-2 border-border bg-[var(--yellow)] font-display text-lg">
              T
            </span>
            <span className="truncate font-display text-lg uppercase tracking-tight">
              TaskFlow
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open command palette"
              className="brutal-btn hidden h-9 items-center gap-2 px-3 text-xs shadow-brutal-xs sm:flex"
            >
              <Search className="size-3.5" />
              <span>Commands</span>
              <span className="flex items-center gap-0.5">
                <kbd className="kbd-hint">⌘</kbd>
                <kbd className="kbd-hint">K</kbd>
              </span>
            </button>
            <button
              type="button"
              onClick={() => setStatsOpen(true)}
              aria-label="View statistics"
              className="brutal-btn flex size-9 items-center justify-center !px-0 shadow-brutal-xs"
            >
              <BarChart3 className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => setShowShortcuts((s) => !s)}
              aria-label="Keyboard shortcuts"
              aria-expanded={showShortcuts}
              className="brutal-btn hidden size-9 items-center justify-center !px-0 shadow-brutal-xs sm:flex"
            >
              <Keyboard className="size-4" />
            </button>
            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(new Event("taskflow:replay-onboarding"))
              }
              aria-label="Replay onboarding tour"
              className="brutal-btn hidden size-9 items-center justify-center !px-0 shadow-brutal-xs sm:flex"
            >
              <HelpCircle className="size-4" />
            </button>
            <div className="hidden text-right sm:block">
              <div className="font-display text-xs uppercase tracking-wider text-foreground">
                {user?.name}
              </div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                {user?.email}
              </div>
            </div>
            <BrutalButton size="sm" variant="danger" onClick={logout}>
              <LogOut className="size-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </BrutalButton>
          </div>
        </div>
        {/* Keyboard shortcuts panel */}
        <AnimatePresence>
          {showShortcuts && (
            <ShortcutsPanel onClose={() => setShowShortcuts(false)} />
          )}
        </AnimatePresence>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 overflow-x-hidden px-4 py-6 sm:px-8 sm:py-8">
        {/* Board title row */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-display text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
              ▸ Task Board
            </p>
            <h1 className="mt-1 text-4xl uppercase leading-none sm:text-5xl">
              <BrutalHeading
                text={`Hey, ${user?.name?.split(" ")[0] ?? "Operator"}`}
                split="words"
                stagger={0.05}
              />
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:gap-2">
            <BrutalButton
              size="sm"
              variant={selectMode ? "ink" : "default"}
              onClick={() => (selectMode ? exitSelectMode() : setSelectMode(true))}
              aria-pressed={selectMode}
            >
              {selectMode ? <X className="size-3.5" /> : <CheckSquare className="size-3.5" />}
              <span className="hidden md:inline">{selectMode ? "Exit" : "Select"}</span>
            </BrutalButton>
            <BrutalButton size="sm" onClick={() => refresh()} disabled={loading}>
              <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} />
              <span className="hidden md:inline">Refresh</span>
            </BrutalButton>
            <BrutalButton size="sm" onClick={handleExport}>
              <Download className="size-3.5" />
              <span className="hidden md:inline">Export</span>
            </BrutalButton>
            <BrutalButton
              size="sm"
              variant={showArchived ? "ink" : "default"}
              onClick={() => setShowArchived((s) => !s)}
              aria-pressed={showArchived}
            >
              <Archive className="size-3.5" />
              <span className="hidden md:inline">{showArchived ? "Board" : "Archive"}</span>
            </BrutalButton>
            <BrutalButton
              size="sm"
              onClick={() => setClearing(true)}
              disabled={!hasCompleted}
            >
              <Eraser className="size-3.5" />
              <span className="hidden md:inline">Clear Done</span>
            </BrutalButton>
            <BrutalButton size="sm" variant="primary" onClick={openCreate}>
              <Plus className="size-3.5" />
              New Task
            </BrutalButton>
          </div>
        </div>

        {/* Summary cards (hidden in archive view) */}
        {!showArchived && (
          <>
            <SummaryCards
              total={stats.total}
              active={stats.active}
              completed={stats.completed}
              overdue={stats.overdue}
              tasks={topLevelTasks}
            />

            <BrutalDivider className="my-6" />
          </>
        )}

        {/* Search + filters + sort (hidden in archive view) */}
        {!showArchived && (
          <BrutalCard className="mb-5 p-3 sm:p-4">
          <div className="mb-4">
            <div className="flex items-center gap-2 border-2 border-border bg-card px-3 shadow-brutal-xs">
              <Search className="size-4 shrink-0 text-muted-foreground" />
              <input
                ref={searchRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search tasks…  (press /)"
                className="h-10 w-full bg-transparent text-sm font-medium outline-none placeholder:text-muted-foreground/70"
                aria-label="Search tasks"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="brutal-tag bg-[var(--yellow)] text-black"
                  aria-label="Clear search"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <FilterBar
              status={status}
              priority={priority}
              onStatusChange={setStatus}
              onPriorityChange={setPriority}
            />
            <SortBar value={sort} onChange={setSort} />
          </div>
        </BrutalCard>
        )}

        {/* Select-all bar (only in select mode with tasks) */}
        {selectMode && filtered.length > 0 && (
          <div className="brutal-card mb-4 flex items-center justify-between p-3">
            <button
              type="button"
              onClick={selectAllFiltered}
              className="brutal-btn px-3 py-1.5 text-xs shadow-brutal-xs"
            >
              <Square className="size-3.5" />
              Select All ({filtered.length})
            </button>
            <span className="font-display text-xs uppercase tracking-wider text-foreground">
              {selectedCount} selected
            </span>
          </div>
        )}

        {/* Active tag filter bar */}
        {activeTag && (
          <div className="brutal-card mb-4 flex items-center justify-between border-2 border-[var(--blue)] bg-[var(--blue)] p-3">
            <span className="font-display text-xs uppercase tracking-wider text-white">
              Filtered by tag:
            </span>
            <div className="flex items-center gap-2">
              <span className="brutal-tag bg-white text-black">#{activeTag}</span>
              <button
                type="button"
                onClick={() => setActiveTag(null)}
                className="brutal-tag bg-white text-black"
                aria-label="Clear tag filter"
              >
                ✕ Clear
              </button>
            </div>
          </div>
        )}

        {/* Task list / Archived list */}
        <section aria-label="Task list">
          {showArchived ? (
            /* Archived view */
            archivedLoading ? (
              <LoadingRows />
            ) : archivedTasks.length === 0 ? (
              <BrutalCard className="flex flex-col items-center justify-center gap-4 p-10 text-center">
                <Archive className="size-10 text-muted-foreground" />
                <h3 className="font-display text-2xl uppercase tracking-tight">
                  Archive Is Empty
                </h3>
                <p className="max-w-sm text-sm font-medium text-muted-foreground">
                  Archived tasks will appear here. Archive a task to clean up
                  your board without deleting it permanently.
                </p>
              </BrutalCard>
            ) : (
              <div className="flex flex-col gap-4">
                {archivedTasks.map((task) => (
                  <BrutalCard
                    key={task.id}
                    className="flex items-center gap-3 p-3 sm:items-center sm:gap-4 sm:p-4"
                  >
                    <div className="min-w-0 flex-1">
                      <span
                        className={cn(
                          "font-display text-base uppercase tracking-tight sm:text-lg",
                          task.done
                            ? "text-muted-foreground line-through"
                            : "text-foreground"
                        )}
                      >
                        {task.title}
                      </span>
                      {task.tags.length > 0 && (
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {task.tags.map((tag) => (
                            <span key={tag} className="brutal-tag bg-muted text-muted-foreground">
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <BrutalButton
                        size="sm"
                        variant="primary"
                        onClick={() => handleRestore(task.id)}
                      >
                        <RotateCcw className="size-3.5" />
                        <span className="hidden sm:inline">Restore</span>
                      </BrutalButton>
                      <BrutalButton
                        size="sm"
                        variant="danger"
                        onClick={() => handleArchiveDelete(task.id)}
                      >
                        <Trash2 className="size-3.5" />
                      </BrutalButton>
                    </div>
                  </BrutalCard>
                ))}
              </div>
            )
          ) : loading && tasks.length === 0 ? (
            <LoadingRows />
          ) : filtered.length === 0 ? (
            <EmptyState onCreate={openCreate} hasTasks={tasks.length > 0} />
          ) : (
            <SortableTaskList
              tasks={filtered}
              allTasks={tasks}
              onReorder={handleReorder}
              onToggle={toggleDone}
              onEdit={openEdit}
              onDelete={setDeleting}
              onDuplicate={duplicateTask}
              onArchive={(id) => archiveTask(id)}
              onOpenDetail={openDetail}
              onTagClick={handleTagClick}
              activeTag={activeTag}
              selectMode={selectMode}
              selectedIds={selectedIds}
              onSelectToggle={toggleSelect}
              onTimerToggle={handleTimerToggle}
            />
          )}
        </section>

        {/* Bulk action bar (sticky at bottom when items selected) */}
        <AnimatePresence>
          {selectMode && selectedCount > 0 && (
            <BulkActionBar
              count={selectedCount}
              onComplete={handleBulkComplete}
              onArchive={handleBulkArchive}
              onDelete={handleBulkDelete}
              onCancel={exitSelectMode}
            />
          )}
        </AnimatePresence>
      </main>

      <footer className="mt-auto border-t-2 border-border bg-foreground px-4 py-4 text-background sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-[0.2em] sm:flex-row">
          <span>
            TaskFlow · {filtered.length} of {tasks.length} shown
            {stats.overdue > 0 && (
              <span className="text-[var(--pink)]"> · {stats.overdue} overdue</span>
            )}
          </span>
          <span className="text-[var(--yellow)]">Ship it.</span>
        </div>
      </footer>

      <TaskModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        initial={editing}
        onSubmit={handleSubmit}
      />

      <ConfirmDeleteDialog
        open={Boolean(deleting)}
        onOpenChange={(o) => !o && setDeleting(null)}
        title={deleting?.title ?? ""}
        onConfirm={async () => {
          if (deleting) await deleteTask(deleting.id);
          setDeleting(null);
        }}
      />

      <ConfirmClearDialog
        open={clearing}
        onOpenChange={setClearing}
        count={stats.completed}
        onConfirm={handleClearCompleted}
      />

      <CommandPalette
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
        tasks={topLevelTasks}
        actions={commandActions}
        onToggleTask={toggleDone}
        onEditTask={openEdit}
        onDeleteTask={setDeleting}
        onDuplicateTask={duplicateTask}
      />

      <TaskDetailDrawer
        task={detailTask}
        subtasks={detailSubtasks}
        allTasks={tasks}
        open={detailOpen}
        onOpenChange={setDetailOpen}
        onUpdate={updateTask}
        onToggle={toggleDone}
        onDelete={(t) => {
          if (t.parentId) {
            deleteTask(t.id);
          } else {
            setDetailOpen(false);
            setDeleting(t);
          }
        }}
        onDuplicate={(t) => {
          setDetailOpen(false);
          duplicateTask(t);
        }}
        onArchive={(t) => {
          setDetailOpen(false);
          archiveTask(t.id);
        }}
        onCreateSubtask={createSubtask}
        onTimerToggle={handleTimerToggle}
        onResetTimer={resetTimer}
        onSetBlockedBy={setBlockedBy}
        onTagClick={handleTagClick}
      />

      <StatsView
        tasks={topLevelTasks}
        open={statsOpen}
        onClose={() => setStatsOpen(false)}
      />

      <FeatureHints />
    </BrutalBackground>
  );
}

function BulkActionBar({
  count,
  onComplete,
  onArchive,
  onDelete,
  onCancel,
}: {
  count: number;
  onComplete: () => void;
  onArchive: () => void;
  onDelete: () => void;
  onCancel: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      transition={{ duration: 0.18, ease: [0.2, 0.6, 0.2, 1] }}
      className="sticky bottom-4 z-30 mt-6"
    >
      <div className="brutal-card flex flex-wrap items-center justify-between gap-3 border-2 border-border bg-[var(--yellow)] p-3 shadow-brutal-lg">
        <span className="font-display text-sm uppercase tracking-tight text-black">
          {count} selected
        </span>
        <div className="flex items-center gap-2">
          <BrutalButton size="sm" variant="ink" onClick={onComplete}>
            <Check className="size-3.5" />
            Complete
          </BrutalButton>
          <BrutalButton size="sm" onClick={onArchive}>
            <Archive className="size-3.5" />
            Archive
          </BrutalButton>
          <BrutalButton size="sm" variant="danger" onClick={onDelete}>
            <Trash2 className="size-3.5" />
            Delete
          </BrutalButton>
          <BrutalButton size="sm" onClick={onCancel}>
            <X className="size-3.5" />
            Cancel
          </BrutalButton>
        </div>
      </div>
    </motion.div>
  );
}

function ShortcutsPanel({ onClose }: { onClose: () => void }) {
  const items: { keys: string[]; label: string }[] = [
    { keys: ["⌘", "K"], label: "Command palette" },
    { keys: ["N"], label: "New task" },
    { keys: ["/"], label: "Focus search" },
    { keys: ["C"], label: "Clear completed" },
    { keys: ["E"], label: "Export CSV" },
    { keys: ["R"], label: "Refresh" },
    { keys: ["Esc"], label: "Close dialog" },
  ];
  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{ duration: 0.2, ease: [0.2, 0.6, 0.2, 1] }}
      className="overflow-hidden border-t-2 border-border bg-[var(--yellow)]"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-8">
        <span className="font-display text-[11px] uppercase tracking-[0.2em] text-foreground">
          Shortcuts
        </span>
        {items.map((it) => (
          <div key={it.label} className="flex items-center gap-1.5">
            {it.keys.map((k) => (
              <kbd key={k} className="kbd-hint">
                {k}
              </kbd>
            ))}
            <span className="text-xs font-bold uppercase tracking-wider text-foreground">
              {it.label}
            </span>
          </div>
        ))}
        <button
          type="button"
          onClick={onClose}
          className="brutal-tag ml-auto bg-foreground text-background"
          aria-label="Close shortcuts"
        >
          ✕
        </button>
      </div>
    </motion.div>
  );
}

function LoadingRows() {
  return (
    <div className="flex flex-col gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <BrutalCard key={i} className="flex h-20 animate-pulse items-center gap-4 p-4">
          <div className="size-9 shrink-0 border-2 border-border bg-muted" />
          <div className="flex-1">
            <div className="h-4 w-1/3 bg-muted" />
            <div className="mt-2 h-3 w-1/2 bg-muted" />
          </div>
        </BrutalCard>
      ))}
    </div>
  );
}

function EmptyState({
  onCreate,
  hasTasks,
}: {
  onCreate: () => void;
  hasTasks: boolean;
}) {
  return (
    <BrutalCard className="flex flex-col items-center justify-center gap-5 p-10 text-center">
      {/* Brutalist ASCII-art empty state */}
      <pre
        className="font-display text-[10px] leading-tight text-foreground/40 sm:text-xs"
        aria-hidden
      >
{hasTasks ? `┌─────────────────────┐
│   N O   M A T C H   │
│                     │
│   ▓▓▓▓▓▓▓▓▓▓▓▓▓     │
│   ▓  Try again  ▓   │
│   ▓▓▓▓▓▓▓▓▓▓▓▓▓     │
│                     │
└─────────────────────┘` : `┌─────────────────────┐
│   B O A R   E M P T Y│
│                     │
│   ░░░░░░░░░░░░░     │
│   ░  Add a   ░     │
│   ░  task!  ░     │
│   ░░░░░░░░░░░░░     │
│                     │
└─────────────────────┘`}
      </pre>
      <div className="flex items-center gap-2">
        <span className="size-3 border-2 border-border bg-[var(--pink)]" />
        <span className="size-3 border-2 border-border bg-[var(--yellow)]" />
        <span className="size-3 border-2 border-border bg-[var(--blue)]" />
      </div>
      <h3 className="font-display text-2xl uppercase tracking-tight">
        {hasTasks ? "No Matching Tasks" : "Board Is Empty"}
      </h3>
      <p className="max-w-sm text-sm font-medium text-muted-foreground">
        {hasTasks
          ? "No tasks match the current filters, search, or sort. Try adjusting them above."
          : "There are no tasks yet. Create your first task to get the board moving."}
      </p>
      {!hasTasks && (
        <BrutalButton size="md" variant="primary" onClick={onCreate}>
          <Plus className="size-4" />
          Create First Task
        </BrutalButton>
      )}
    </BrutalCard>
  );
}
