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
        await taskApi.update(task.id, { done: !task.done });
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

  return {
    tasks,
    loading,
    error,
    refresh,
    createTask,
    updateTask,
    toggleDone,
    deleteTask,
  };
}
