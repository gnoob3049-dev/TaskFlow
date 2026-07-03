"use client";

import { useMemo, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Plus, LogOut, RefreshCw, Search } from "lucide-react";
import {
  BrutalBackground,
  BrutalCard,
  BrutalDivider,
  BrutalButton,
  BrutalHeading,
} from "@/components/brutalist";
import { SummaryCards } from "@/components/tasks/SummaryCards";
import {
  FilterBar,
  type PriorityFilter,
  type StatusFilter,
} from "@/components/tasks/FilterBar";
import { TaskRow } from "@/components/tasks/TaskRow";
import { TaskModal } from "@/components/tasks/TaskModal";
import { ConfirmDeleteDialog } from "@/components/tasks/ConfirmDeleteDialog";
import { useAuth } from "@/context/AuthContext";
import { useTasks } from "@/hooks/use-tasks";
import type { Task } from "@/lib/types";

export function DashboardView() {
  const { user, logout } = useAuth();
  const { tasks, loading, refresh, createTask, updateTask, toggleDone, deleteTask } =
    useTasks(true);

  const [status, setStatus] = useState<StatusFilter>("all");
  const [priority, setPriority] = useState<PriorityFilter>("all");
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [deleting, setDeleting] = useState<Task | null>(null);

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.done).length;
    const active = total - completed;
    return { total, active, completed };
  }, [tasks]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tasks
      .filter((t) => {
        if (status === "active") return !t.done;
        if (status === "completed") return t.done;
        return true;
      })
      .filter((t) => (priority === "all" ? true : t.priority === priority))
      .filter((t) =>
        q
          ? t.title.toLowerCase().includes(q) ||
            (t.description ?? "").toLowerCase().includes(q)
          : true
      )
      .sort((a, b) => {
        if (a.done !== b.done) return a.done ? 1 : -1;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [tasks, status, priority, query]);

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };
  const openEdit = (task: Task) => {
    setEditing(task);
    setModalOpen(true);
  };

  const handleSubmit = async (input: {
    title: string;
    description?: string;
    dueDate?: string | null;
    priority: Task["priority"];
  }) => {
    if (editing) {
      await updateTask(editing.id, input);
    } else {
      await createTask(input);
    }
  };

  return (
    <BrutalBackground className="flex min-h-screen flex-col">
      {/* Header */}
      <header className="border-b-2 border-black bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-8">
          <div className="flex min-w-0 items-center gap-2">
            <span className="flex size-8 shrink-0 items-center justify-center border-2 border-black bg-[var(--yellow)] font-display text-lg">
              T
            </span>
            <span className="truncate font-display text-lg uppercase tracking-tight">
              TaskFlow
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden text-right sm:block">
              <div className="font-display text-xs uppercase tracking-wider text-black">
                {user?.name}
              </div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">
                {user?.email}
              </div>
            </div>
            <BrutalButton size="sm" variant="danger" onClick={logout}>
              <LogOut className="size-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </BrutalButton>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-8 sm:py-8">
        {/* Board title row */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-display text-[11px] uppercase tracking-[0.25em] text-neutral-500">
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
          <div className="flex items-center gap-2">
            <BrutalButton size="sm" onClick={() => refresh()} disabled={loading}>
              <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Refresh</span>
            </BrutalButton>
            <BrutalButton size="sm" variant="primary" onClick={openCreate}>
              <Plus className="size-3.5" />
              New Task
            </BrutalButton>
          </div>
        </div>

        {/* Summary cards */}
        <SummaryCards
          total={stats.total}
          active={stats.active}
          completed={stats.completed}
        />

        <BrutalDivider className="my-6" />

        {/* Search + filters */}
        <BrutalCard className="mb-5 p-3 sm:p-4">
          <div className="mb-4">
            <div className="flex items-center gap-2 border-2 border-black bg-white px-3 shadow-brutal-xs">
              <Search className="size-4 shrink-0 text-neutral-500" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search tasks…"
                className="h-10 w-full bg-transparent text-sm font-medium outline-none placeholder:text-neutral-400"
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
          <FilterBar
            status={status}
            priority={priority}
            onStatusChange={setStatus}
            onPriorityChange={setPriority}
          />
        </BrutalCard>

        {/* Task list */}
        <section aria-label="Task list">
          {loading && tasks.length === 0 ? (
            <LoadingRows />
          ) : filtered.length === 0 ? (
            <EmptyState onCreate={openCreate} hasTasks={tasks.length > 0} />
          ) : (
            <div className="flex flex-col gap-4">
              <AnimatePresence initial={false}>
                {filtered.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    onToggle={() => toggleDone(task)}
                    onEdit={() => openEdit(task)}
                    onDelete={() => setDeleting(task)}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}
        </section>
      </main>

      <footer className="mt-auto border-t-2 border-black bg-black px-4 py-4 text-white sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-[0.2em] sm:flex-row">
          <span>
            TaskFlow · {filtered.length} of {tasks.length} shown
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
    </BrutalBackground>
  );
}

function LoadingRows() {
  return (
    <div className="flex flex-col gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <BrutalCard key={i} className="flex h-20 animate-pulse items-center gap-4 p-4">
          <div className="size-9 shrink-0 border-2 border-black bg-neutral-200" />
          <div className="flex-1">
            <div className="h-4 w-1/3 bg-neutral-200" />
            <div className="mt-2 h-3 w-1/2 bg-neutral-100" />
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
    <BrutalCard className="flex flex-col items-center justify-center gap-4 p-10 text-center">
      <div className="flex items-center gap-2">
        <span className="size-3 border-2 border-black bg-[var(--pink)]" />
        <span className="size-3 border-2 border-black bg-[var(--yellow)]" />
        <span className="size-3 border-2 border-black bg-[var(--blue)]" />
      </div>
      <h3 className="font-display text-2xl uppercase tracking-tight">
        {hasTasks ? "No Matching Tasks" : "Board Is Empty"}
      </h3>
      <p className="max-w-sm text-sm font-medium text-neutral-600">
        {hasTasks
          ? "No tasks match the current filters or search. Try adjusting them above."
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
