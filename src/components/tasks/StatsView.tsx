"use client";

import { motion } from "framer-motion";
import {
  CheckCircle2,
  Circle,
  AlertTriangle,
  TrendingUp,
  Tag as TagIcon,
  Flag,
} from "lucide-react";
import { BrutalCard, BrutalButton } from "@/components/brutalist";
import {
  tagColor,
  formatDuration,
  liveTrackedMs,
  type Priority,
  type Task,
} from "@/lib/types";
import { cn } from "@/lib/utils";
import { X, Clock } from "lucide-react";

interface StatsViewProps {
  tasks: Task[];
  open: boolean;
  onClose: () => void;
}

const priorityMeta: Record<Priority, { label: string; bg: string; text: string }> = {
  High: { label: "High", bg: "bg-[var(--pink)]", text: "text-white" },
  Medium: { label: "Medium", bg: "bg-[var(--yellow)]", text: "text-black" },
  Low: { label: "Low", bg: "bg-[var(--blue)]", text: "text-white" },
};

export function StatsView({ tasks, open, onClose }: StatsViewProps) {
  if (!open) return null;

  const total = tasks.length;
  const completed = tasks.filter((t) => t.done).length;
  const active = total - completed;
  const overdue = tasks.filter(
    (t) => !t.done && t.dueDate && new Date(t.dueDate).getTime() < Date.now()
  ).length;
  const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);

  // Priority distribution (active only)
  const priorityCounts: Record<Priority, number> = { High: 0, Medium: 0, Low: 0 };
  tasks
    .filter((t) => !t.done)
    .forEach((t) => {
      priorityCounts[t.priority]++;
    });
  const activeTotal = active || 1;

  // Tag distribution
  const tagCounts = new Map<string, number>();
  tasks.forEach((t) => {
    t.tags.forEach((tag) => {
      tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
    });
  });
  const sortedTags = Array.from(tagCounts.entries()).sort((a, b) => b[1] - a[1]);
  const maxTagCount = sortedTags[0]?.[1] ?? 1;

  // Completion over last 7 days (based on updatedAt of done tasks)
  const days: { label: string; count: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const next = new Date(d);
    next.setDate(next.getDate() + 1);
    const count = tasks.filter((t) => {
      if (!t.done) return false;
      const u = new Date(t.updatedAt);
      return u >= d && u < next;
    }).length;
    days.push({
      label: d.toLocaleDateString(undefined, { weekday: "short" }).slice(0, 2),
      count,
    });
  }
  const maxDayCount = Math.max(1, ...days.map((d) => d.count));

  // Time tracking: total + top tasks
  const totalTime = tasks.reduce((sum, t) => sum + liveTrackedMs(t), 0);
  const timedTasks = tasks
    .filter((t) => t.trackedMs > 0 || t.timerStartedAt)
    .map((t) => ({ task: t, ms: liveTrackedMs(t) }))
    .sort((a, b) => b.ms - a.ms)
    .slice(0, 5);
  const maxTimedMs = timedTasks[0]?.ms ?? 1;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      className="fixed inset-0 z-[65] bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: 0.98 }}
        transition={{ duration: 0.2, ease: [0.2, 0.6, 0.2, 1] }}
        className="brutal-bg absolute inset-2 overflow-y-auto rounded-none border-2 border-border sm:inset-8"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Statistics"
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b-2 border-border bg-[var(--blue)] px-5 py-4">
          <span className="font-display text-lg uppercase tracking-[0.15em] text-white">
            Statistics
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close statistics"
            className="brutal-btn flex size-8 items-center justify-center !px-0 bg-white shadow-brutal-xs"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="mx-auto max-w-4xl space-y-5 p-5">
          {/* Top stat cards */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <StatTile
              icon={Circle}
              label="Active"
              value={active}
              accent="bg-[var(--blue)]"
              textClass="text-white"
              delay={0}
            />
            <StatTile
              icon={CheckCircle2}
              label="Done"
              value={completed}
              accent="bg-[var(--yellow)]"
              textClass="text-black"
              delay={0.06}
            />
            <StatTile
              icon={AlertTriangle}
              label="Overdue"
              value={overdue}
              accent="bg-[var(--pink)]"
              textClass="text-white"
              delay={0.12}
            />
            <StatTile
              icon={TrendingUp}
              label="Rate"
              value={completionRate}
              suffix="%"
              accent="bg-foreground"
              textClass="text-background"
              delay={0.18}
            />
          </div>

          {/* Completion over 7 days */}
          <BrutalCard className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-display text-[11px] uppercase tracking-[0.2em] text-foreground">
                Completed · Last 7 Days
              </span>
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                {days.reduce((s, d) => s + d.count, 0)} total
              </span>
            </div>
            <div className="flex items-end justify-between gap-2" style={{ height: 140 }}>
              {days.map((d, i) => (
                <div key={i} className="flex flex-1 flex-col items-center gap-2">
                  <div className="flex w-full flex-1 items-end">
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${(d.count / maxDayCount) * 100}%` }}
                      transition={{ duration: 0.4, delay: 0.1 + i * 0.05, ease: [0.2, 0.7, 0.2, 1] }}
                      className={cn(
                        "w-full border-2 border-border",
                        d.count > 0 ? "bg-[var(--yellow)]" : "bg-muted"
                      )}
                      style={{ minHeight: d.count > 0 ? 8 : 2 }}
                    >
                      {d.count > 0 && (
                        <span className="flex h-full items-center justify-center font-display text-xs text-black">
                          {d.count}
                        </span>
                      )}
                    </motion.div>
                  </div>
                  <span className="font-display text-[10px] uppercase tracking-wider text-muted-foreground">
                    {d.label}
                  </span>
                </div>
              ))}
            </div>
          </BrutalCard>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Priority distribution (active) */}
            <BrutalCard className="p-5">
              <div className="mb-4 flex items-center gap-1.5">
                <Flag className="size-3.5 text-muted-foreground" />
                <span className="font-display text-[11px] uppercase tracking-[0.2em] text-foreground">
                  Priority · Active
                </span>
              </div>
              <div className="space-y-3">
                {(["High", "Medium", "Low"] as Priority[]).map((p, i) => {
                  const count = priorityCounts[p];
                  const pct = Math.round((count / activeTotal) * 100);
                  const meta = priorityMeta[p];
                  return (
                    <div key={p}>
                      <div className="mb-1 flex items-center justify-between">
                        <span className="font-display text-xs uppercase tracking-wider text-foreground">
                          {meta.label}
                        </span>
                        <span className="font-display text-xs text-muted-foreground">
                          {count} · {pct}%
                        </span>
                      </div>
                      <div className="h-6 w-full border-2 border-border bg-card">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.4, delay: 0.15 + i * 0.06, ease: [0.2, 0.7, 0.2, 1] }}
                          className={cn("h-full", meta.bg, meta.text)}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </BrutalCard>

            {/* Tag distribution */}
            <BrutalCard className="p-5">
              <div className="mb-4 flex items-center gap-1.5">
                <TagIcon className="size-3.5 text-muted-foreground" />
                <span className="font-display text-[11px] uppercase tracking-[0.2em] text-foreground">
                  Tag Distribution
                </span>
              </div>
              {sortedTags.length === 0 ? (
                <div className="flex h-32 items-center justify-center">
                  <span className="font-display text-xs uppercase tracking-widest text-muted-foreground">
                    No tags yet
                  </span>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {sortedTags.slice(0, 8).map(([tag, count], i) => {
                    const c = tagColor(tag);
                    const pct = Math.round((count / maxTagCount) * 100);
                    return (
                      <div key={tag} className="flex items-center gap-2">
                        <span className={cn("brutal-tag shrink-0", c.bg, c.text)}>
                          #{tag}
                        </span>
                        <div className="h-5 flex-1 border-2 border-border bg-card">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={{ duration: 0.4, delay: 0.15 + i * 0.05, ease: [0.2, 0.7, 0.2, 1] }}
                            className={cn("h-full", c.bg, c.text)}
                          />
                        </div>
                        <span className="font-display text-xs text-muted-foreground">
                          {count}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </BrutalCard>
          </div>

          {/* Time tracking breakdown */}
          <BrutalCard className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Clock className="size-3.5 text-muted-foreground" />
                <span className="font-display text-[11px] uppercase tracking-[0.2em] text-foreground">
                  Time Tracked
                </span>
              </div>
              <span className="font-display text-sm tabular-nums text-foreground">
                {formatDuration(totalTime)}
              </span>
            </div>
            {timedTasks.length === 0 ? (
              <div className="flex h-20 items-center justify-center">
                <span className="font-display text-xs uppercase tracking-widest text-muted-foreground">
                  No time tracked yet
                </span>
              </div>
            ) : (
              <div className="space-y-2.5">
                {timedTasks.map(({ task, ms }, i) => (
                  <div key={task.id} className="flex items-center gap-2">
                    <span className="w-32 shrink-0 truncate text-xs font-bold uppercase tracking-wider text-foreground" title={task.title}>
                      {task.title.slice(0, 18)}
                      {task.title.length > 18 ? "…" : ""}
                    </span>
                    <div className="h-5 flex-1 border-2 border-border bg-card">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(ms / maxTimedMs) * 100}%` }}
                        transition={{ duration: 0.4, delay: 0.1 + i * 0.05, ease: [0.2, 0.7, 0.2, 1] }}
                        className={cn(
                          "h-full",
                          task.timerStartedAt
                            ? "bg-[var(--pink)]"
                            : "bg-[var(--blue)]"
                        )}
                      />
                    </div>
                    <span className="w-16 shrink-0 text-right font-display text-xs tabular-nums text-muted-foreground">
                      {formatDuration(ms)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </BrutalCard>

          {/* Close button */}
          <div className="flex justify-center pt-2">
            <BrutalButton size="md" variant="primary" onClick={onClose}>
              Back to Board
            </BrutalButton>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function StatTile({
  icon: Icon,
  label,
  value,
  suffix,
  accent,
  textClass,
  delay,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  suffix?: string;
  accent: string;
  textClass: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay }}
    >
      <div className="brutal-card overflow-hidden">
        <div className={cn("flex items-center gap-2 border-b-2 border-border px-3 py-2", accent, textClass)}>
          <Icon className="size-4" />
          <span className="font-display text-[10px] uppercase tracking-[0.15em]">
            {label}
          </span>
        </div>
        <div className="px-3 py-4 text-center">
          <span className="font-display text-4xl text-foreground">
            {value}
            {suffix}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
