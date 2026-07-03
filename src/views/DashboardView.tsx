"use client";

import { useMemo, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Train, Plus, LogOut, RefreshCw, Radio } from "lucide-react";
import {
  GrooveBackground,
  DisplayPanel,
  GrooveDivider,
  SplitFlapText,
  FlapButton,
} from "@/components/solari";
import { SummaryCards } from "@/components/tasks/SummaryCards";
import { FilterBar, type PriorityFilter, type StatusFilter } from "@/components/tasks/FilterBar";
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
    return tasks
      .filter((t) => {
        if (status === "active") return !t.done;
        if (status === "completed") return t.done;
        return true;
      })
      .filter((t) => (priority === "all" ? true : t.priority === priority))
      .sort((a, b) => {
        // active first, then by createdAt desc
        if (a.done !== b.done) return a.done ? 1 : -1;
        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      });
  }, [tasks, status, priority]);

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

  const handleLogout = () => {
    logout();
  };

  return (
    <GrooveBackground className="flex min-h-screen flex-col">
      {/* Header */}
      <header className="border-b border-[#2a2a2a] px-4 py-3 sm:px-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <Train className="size-5 shrink-0 text-amber amber-glow" />
            <span className="truncate text-sm uppercase tracking-[0.3em] text-amber">
              TaskFlow
            </span>
            <span className="hidden items-center gap-1.5 border border-[#3a2e14] px-2 py-0.5 text-[10px] uppercase tracking-widest text-amber-muted sm:flex">
              <Radio className="size-3 animate-solari-blink" />
              Departures
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden text-right sm:block">
              <div className="text-[11px] uppercase tracking-widest text-amber">
                {user?.name}
              </div>
              <div className="text-[10px] uppercase tracking-widest amber-muted">
                {user?.email}
              </div>
            </div>
            <FlapButton size="sm" variant="danger" onClick={handleLogout}>
              <LogOut className="size-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </FlapButton>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-8 sm:py-8">
        {/* Board title */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="amber-muted mb-1 text-[11px] uppercase tracking-[0.3em]">
              ▸ Task Board
            </p>
            <h1 className="text-3xl uppercase tracking-tight sm:text-4xl">
              <SplitFlapText
                text={`Hi, ${user?.name?.split(" ")[0] ?? "Operator"}`}
                stagger={0.03}
                duration={0.35}
                className="justify-start"
              />
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <FlapButton size="sm" onClick={() => refresh()} disabled={loading}>
              <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Refresh</span>
            </FlapButton>
            <FlapButton size="sm" variant="primary" onClick={openCreate}>
              <Plus className="size-3.5" />
              New Task
            </FlapButton>
          </div>
        </div>

        {/* Summary cards */}
        <SummaryCards
          total={stats.total}
          active={stats.active}
          completed={stats.completed}
        />

        <GrooveDivider className="my-6" />

        {/* Filters */}
        <DisplayPanel className="mb-5 rounded-md p-3 sm:p-4">
          <FilterBar
            status={status}
            priority={priority}
            onStatusChange={setStatus}
            onPriorityChange={setPriority}
          />
        </DisplayPanel>

        {/* Task list */}
        <section aria-label="Task list">
          {loading && tasks.length === 0 ? (
            <LoadingRows />
          ) : filtered.length === 0 ? (
            <EmptyState onCreate={openCreate} hasTasks={tasks.length > 0} />
          ) : (
            <div className="flex flex-col gap-3">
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

      <footer className="mt-auto border-t border-[#2a2a2a] px-4 py-4 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 text-[10px] uppercase tracking-[0.25em] amber-dim sm:flex-row">
          <span>
            TaskFlow · {filtered.length} of {tasks.length} shown
          </span>
          <span>Platform 03 · Standing by</span>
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
    </GrooveBackground>
  );
}

function LoadingRows() {
  return (
    <div className="flex flex-col gap-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <DisplayPanel
          key={i}
          className="flex h-16 animate-pulse items-center gap-4 rounded-md p-4"
        >
          <div className="size-8 shrink-0 rounded-sm border border-[#333] bg-[#222]" />
          <div className="flex-1">
            <div className="h-3 w-1/3 rounded bg-[#2a2110]" />
            <div className="mt-2 h-2 w-1/2 rounded bg-[#222]" />
          </div>
        </DisplayPanel>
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
    <DisplayPanel className="flex flex-col items-center justify-center gap-4 rounded-md p-10 text-center">
      <div className="amber-glow text-5xl tracking-[0.3em] text-amber-dim">
        ●─●─●
      </div>
      <h3 className="text-lg uppercase tracking-[0.2em] text-amber amber-glow">
        {hasTasks ? "No Matching Departures" : "Board Is Clear"}
      </h3>
      <p className="amber-muted max-w-sm text-xs leading-relaxed tracking-wide">
        {hasTasks
          ? "No tasks match the current filters. Try adjusting the status or priority filters above."
          : "There are no tasks on the board yet. Log your first departure to get the flaps turning."}
      </p>
      {!hasTasks && (
        <FlapButton size="md" variant="primary" onClick={onCreate}>
          <Plus className="size-4" />
          Log First Task
        </FlapButton>
      )}
    </DisplayPanel>
  );
}
