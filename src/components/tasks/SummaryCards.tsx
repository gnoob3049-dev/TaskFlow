"use client";

import { motion } from "framer-motion";
import { BrutalCounter, ProgressBar } from "@/components/brutalist";
import { AlertTriangle } from "lucide-react";
import { PriorityDistribution } from "@/components/tasks/PriorityDistribution";
import type { Task } from "@/lib/types";

interface SummaryCardsProps {
  total: number;
  active: number;
  completed: number;
  overdue: number;
  tasks: Task[];
}

export function SummaryCards({
  total,
  active,
  completed,
  overdue,
  tasks,
}: SummaryCardsProps) {
  const pct = total === 0 ? 0 : Math.round((completed / total) * 100);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard
          label="Total"
          value={total}
          accent="yellow"
          delay={0}
          suffix="tasks"
        />
        <SummaryCard
          label="Active"
          value={active}
          accent="blue"
          delay={0.08}
          suffix="open"
        />
        <SummaryCard
          label="Done"
          value={completed}
          accent="ink"
          delay={0.16}
          suffix="complete"
        />
      </div>

      {/* Progress + overdue strip */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, delay: 0.22 }}
        className="brutal-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-5"
      >
        <div className="flex-1">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="font-display text-[11px] uppercase tracking-[0.2em] text-foreground">
              Completion
            </span>
            <span className="font-display text-sm text-foreground">{pct}%</span>
          </div>
          <ProgressBar value={completed} total={total} />
        </div>
        {overdue > 0 && (
          <div className="flex shrink-0 items-center gap-2 border-2 border-border bg-[var(--pink)] px-3 py-2 text-white shadow-brutal-xs">
            <AlertTriangle className="size-4" strokeWidth={2.5} />
            <span className="font-display text-xs uppercase tracking-wider">
              {overdue} Overdue
            </span>
          </div>
        )}
      </motion.div>

      {/* Priority distribution chart */}
      <PriorityDistribution tasks={tasks} />
    </div>
  );
}

function SummaryCard({
  label,
  value,
  accent,
  delay,
  suffix,
}: {
  label: string;
  value: number;
  accent: "yellow" | "blue" | "pink" | "ink";
  delay: number;
  suffix: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, delay, ease: [0.2, 0.6, 0.2, 1] }}
    >
      <BrutalCounter value={value} accent={accent} className="h-full" />
      <div className="mt-2 flex items-center justify-between px-1">
        <span className="font-display text-xs uppercase tracking-[0.2em] text-foreground">
          {label}
        </span>
        <span className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
          {suffix}
        </span>
      </div>
    </motion.div>
  );
}
