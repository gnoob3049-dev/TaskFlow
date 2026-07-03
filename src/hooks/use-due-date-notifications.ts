"use client";

import { useEffect, useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import type { Task } from "@/lib/types";

const NOTIFIED_KEY = "taskflow_notified_due";

/**
 * Checks for tasks due today (or overdue) and fires a toast notification
 * once per task per session. Also requests browser Notification permission.
 */
export function useDueDateNotifications(tasks: Task[], enabled: boolean) {
  const { toast } = useToast();
  const notifiedRef = useRef<Set<string>>(new Set());

  // Load already-notified IDs from sessionStorage.
  useEffect(() => {
    try {
      const stored = window.sessionStorage.getItem(NOTIFIED_KEY);
      if (stored) {
        const ids = JSON.parse(stored) as string[];
        notifiedRef.current = new Set(ids);
      }
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const now = Date.now();
    const today = new Date();
    today.setHours(23, 59, 59, 999);

    const dueTodayOrOverdue = tasks.filter((t) => {
      if (t.done || t.archived || !t.dueDate) return false;
      const due = new Date(t.dueDate).getTime();
      return due <= today.getTime() && due >= now - 7 * 24 * 60 * 60 * 1000; // within the last 7 days or today
    });

    if (dueTodayOrOverdue.length === 0) return;

    // Request notification permission once.
    if (
      typeof window !== "undefined" &&
      "Notification" in window &&
      Notification.permission === "default"
    ) {
      Notification.requestPermission().catch(() => {});
    }

    const newNotified: string[] = [];
    dueTodayOrOverdue.forEach((task) => {
      if (notifiedRef.current.has(task.id)) return;
      notifiedRef.current.add(task.id);
      newNotified.push(task.id);

      const dueDate = new Date(task.dueDate!);
      const isToday = dueDate.toDateString() === new Date().toDateString();
      const isOverdue = dueDate.getTime() < now;

      toast({
        title: isOverdue ? "Overdue task" : "Due today",
        description: `${task.title}${isOverdue ? " is overdue" : " is due today"}`,
      });

      // Also fire a browser notification if permitted.
      if (
        typeof window !== "undefined" &&
        "Notification" in window &&
        Notification.permission === "granted"
      ) {
        try {
          new Notification(isOverdue ? "⚠ Overdue task" : "📋 Due today", {
            body: task.title,
          });
        } catch {
          /* ignore */
        }
      }
    });

    if (newNotified.length > 0) {
      try {
        window.sessionStorage.setItem(
          NOTIFIED_KEY,
          JSON.stringify(Array.from(notifiedRef.current))
        );
      } catch {
        /* ignore */
      }
    }
  }, [tasks, enabled, toast]);
}
