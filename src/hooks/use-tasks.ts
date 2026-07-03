"use client";

import { useCallback, useEffect, useState } from "react";
import { taskApi } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import type { Task, TaskInput } from "@/lib/types";

export function useTasks(enabled: boolean) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const refresh = useCallback(async () => {
    if (!enabled) return;
    setLoading(true);
    setError(null);
    try {
      const data = await taskApi.list();
      setTasks(data);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load tasks.";
      setError(message);
      toast({
        title: "Connection error",
        description: message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [enabled, toast]);

  useEffect(() => {
    if (enabled) refresh();
  }, [enabled, refresh]);

  const createTask = useCallback(async (input: TaskInput) => {
    try {
      const created = await taskApi.create(input);
      setTasks((prev) => [created, ...prev]);
      toast({ title: "Task logged", description: created.title });
      return created;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to create task.";
      toast({
        title: "Could not create task",
        description: message,
        variant: "destructive",
      });
      throw err;
    }
  }, [toast]);

  const updateTask = useCallback(
    async (id: string, input: Partial<TaskInput>) => {
      try {
        const updated = await taskApi.update(id, input);
        setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
        return updated;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to update task.";
        toast({
          title: "Could not update task",
          description: message,
          variant: "destructive",
        });
        throw err;
      }
    },
    [toast]
  );

  const toggleDone = useCallback(
    async (task: Task) => {
      // Optimistic update for snappy flap feedback.
      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? { ...t, done: !t.done } : t))
      );
      try {
        const updated = await taskApi.update(task.id, { done: !task.done });
        // Use the server response (handles recurring tasks: backend reopens
        // with a new due date instead of marking done).
        setTasks((prev) => prev.map((t) => (t.id === task.id ? updated : t)));
      } catch (err) {
        // rollback
        setTasks((prev) =>
          prev.map((t) => (t.id === task.id ? task : t))
        );
        const message =
          err instanceof Error ? err.message : "Failed to update task.";
        toast({
          title: "Could not update task",
          description: message,
          variant: "destructive",
        });
      }
    },
    [toast]
  );

  const deleteTask = useCallback(
    async (id: string) => {
      const prev = tasks;
      setTasks((p) => p.filter((t) => t.id !== id));
      try {
        await taskApi.remove(id);
        toast({ title: "Task removed" });
      } catch (err) {
        setTasks(prev);
        const message =
          err instanceof Error ? err.message : "Failed to delete task.";
        toast({
          title: "Could not delete task",
          description: message,
          variant: "destructive",
        });
      }
    },
    [tasks, toast]
  );

  const duplicateTask = useCallback(
    async (task: Task) => {
      try {
        const created = await taskApi.create({
          title: `${task.title} (copy)`,
          description: task.description ?? undefined,
          dueDate: task.dueDate,
          priority: task.priority,
          tags: task.tags,
          done: false,
        });
        setTasks((prev) => [created, ...prev]);
        toast({ title: "Task duplicated", description: created.title });
        return created;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to duplicate task.";
        toast({
          title: "Could not duplicate task",
          description: message,
          variant: "destructive",
        });
        throw err;
      }
    },
    [toast]
  );

  const clearCompleted = useCallback(async () => {
    const completed = tasks.filter((t) => t.done);
    if (completed.length === 0) return 0;
    const prev = tasks;
    setTasks((p) => p.filter((t) => !t.done));
    try {
      await Promise.all(completed.map((t) => taskApi.remove(t.id)));
      toast({ title: `${completed.length} completed task${completed.length === 1 ? "" : "s"} cleared` });
      return completed.length;
    } catch (err) {
      setTasks(prev);
      const message =
        err instanceof Error ? err.message : "Failed to clear completed tasks.";
      toast({
        title: "Could not clear completed",
        description: message,
        variant: "destructive",
      });
      throw err;
    }
  }, [tasks, toast]);

  const bulkSetDone = useCallback(
    async (ids: string[], done: boolean) => {
      if (ids.length === 0) return;
      const prev = tasks;
      setTasks((p) =>
        p.map((t) => (ids.includes(t.id) ? { ...t, done } : t))
      );
      try {
        for (const id of ids) {
          await taskApi.update(id, { done });
        }
        toast({
          title: `${ids.length} task${ids.length === 1 ? "" : "s"} ${
            done ? "completed" : "reopened"
          }`,
        });
      } catch (err) {
        setTasks(prev);
        const message =
          err instanceof Error ? err.message : "Failed to update tasks.";
        toast({
          title: "Bulk update failed",
          description: message,
          variant: "destructive",
        });
        throw err;
      }
    },
    [tasks, toast]
  );

  const bulkDelete = useCallback(
    async (ids: string[]) => {
      if (ids.length === 0) return;
      const prev = tasks;
      setTasks((p) => p.filter((t) => !ids.includes(t.id)));
      try {
        for (const id of ids) {
          await taskApi.remove(id);
        }
        toast({ title: `${ids.length} task${ids.length === 1 ? "" : "s"} deleted` });
      } catch (err) {
        setTasks(prev);
        const message =
          err instanceof Error ? err.message : "Failed to delete tasks.";
        toast({
          title: "Bulk delete failed",
          description: message,
          variant: "destructive",
        });
        throw err;
      }
    },
    [tasks, toast]
  );

  const archiveTask = useCallback(
    async (id: string) => {
      try {
        await taskApi.update(id, { archived: true });
        setTasks((prev) => prev.filter((t) => t.id !== id));
        toast({ title: "Task archived" });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to archive task.";
        toast({
          title: "Could not archive task",
          description: message,
          variant: "destructive",
        });
        throw err;
      }
    },
    [toast]
  );

  const restoreTask = useCallback(
    async (id: string) => {
      try {
        await taskApi.update(id, { archived: false });
        setTasks((prev) =>
          prev.map((t) => (t.id === id ? { ...t, archived: false } : t))
        );
        toast({ title: "Task restored" });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to restore task.";
        toast({
          title: "Could not restore task",
          description: message,
          variant: "destructive",
        });
        throw err;
      }
    },
    [toast]
  );

  const createSubtask = useCallback(
    async (parentId: string, title: string) => {
      try {
        const created = await taskApi.create({ title, parentId });
        setTasks((prev) => [...prev, created]);
        return created;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to create subtask.";
        toast({
          title: "Could not create subtask",
          description: message,
          variant: "destructive",
        });
        throw err;
      }
    },
    [toast]
  );

  const reorderTasks = useCallback(
    async (orderedIds: string[]) => {
      // Optimistic: update local order immediately.
      const orderMap = new Map(orderedIds.map((id, i) => [id, i]));
      setTasks((prev) =>
        prev.map((t) =>
          orderMap.has(t.id) ? { ...t, order: orderMap.get(t.id)! } : t
        )
      );
      try {
        await taskApi.reorder(orderedIds);
      } catch (err) {
        // Rollback by refreshing from server.
        const message =
          err instanceof Error ? err.message : "Failed to reorder tasks.";
        toast({
          title: "Reorder failed",
          description: message,
          variant: "destructive",
        });
        refresh();
      }
    },
    [toast, refresh]
  );

  const bulkArchive = useCallback(
    async (ids: string[]) => {
      if (ids.length === 0) return;
      const prev = tasks;
      setTasks((p) => p.filter((t) => !ids.includes(t.id)));
      try {
        // Sequential to avoid dev-server compile races.
        for (const id of ids) {
          await taskApi.update(id, { archived: true });
        }
        toast({ title: `${ids.length} task${ids.length === 1 ? "" : "s"} archived` });
      } catch (err) {
        setTasks(prev);
        const message =
          err instanceof Error ? err.message : "Failed to archive tasks.";
        toast({
          title: "Bulk archive failed",
          description: message,
          variant: "destructive",
        });
        throw err;
      }
    },
    [tasks, toast]
  );

  const startTimer = useCallback(
    async (id: string) => {
      // Optimistic: stop any other running timers + start this one.
      const now = new Date().toISOString();
      setTasks((prev) =>
        prev.map((t) => {
          if (t.id === id) return { ...t, timerStartedAt: now };
          if (t.timerStartedAt) {
            // Accumulate elapsed for the previously-running timer.
            const elapsed = Date.now() - new Date(t.timerStartedAt).getTime();
            return { ...t, trackedMs: t.trackedMs + elapsed, timerStartedAt: null };
          }
          return t;
        })
      );
      try {
        await taskApi.update(id, { timerAction: "start" });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to start timer.";
        toast({
          title: "Timer error",
          description: message,
          variant: "destructive",
        });
        refresh();
      }
    },
    [toast, refresh]
  );

  const stopTimer = useCallback(
    async (id: string) => {
      setTasks((prev) =>
        prev.map((t) => {
          if (t.id !== id || !t.timerStartedAt) return t;
          const elapsed = Date.now() - new Date(t.timerStartedAt).getTime();
          return { ...t, trackedMs: t.trackedMs + elapsed, timerStartedAt: null };
        })
      );
      try {
        await taskApi.update(id, { timerAction: "stop" });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to stop timer.";
        toast({
          title: "Timer error",
          description: message,
          variant: "destructive",
        });
        refresh();
      }
    },
    [toast, refresh]
  );

  const resetTimer = useCallback(
    async (id: string) => {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === id ? { ...t, trackedMs: 0, timerStartedAt: null } : t
        )
      );
      try {
        await taskApi.update(id, { timerAction: "reset" });
        toast({ title: "Timer reset" });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to reset timer.";
        toast({
          title: "Timer error",
          description: message,
          variant: "destructive",
        });
        refresh();
      }
    },
    [toast, refresh]
  );

  const setBlockedBy = useCallback(
    async (id: string, blockedBy: string[]) => {
      try {
        const updated = await taskApi.update(id, { blockedBy });
        setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
        return updated;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to update dependencies.";
        toast({
          title: "Dependency error",
          description: message,
          variant: "destructive",
        });
        throw err;
      }
    },
    [toast]
  );

  return {
    tasks,
    loading,
    error,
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
  };
}
