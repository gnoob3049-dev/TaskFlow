"use client";

import { motion } from "framer-motion";
import type { Priority, Task } from "@/lib/types";

interface PriorityDistributionProps {
  tasks: Task[];
}

const priorityMeta: Record<
  Priority,
  { label: string; barClass: string; textClass: string }
> = {
  High: {
    label: "High",
    barClass: "bg-[var(--pink)]",
    textClass: "text-white",
  },
  Medium: {
    label: "Med",
    barClass: "bg-[var(--yellow)]",
    textClass: "text-black",
  },
  Low: {
    label: "Low",
    barClass: "bg-[var(--blue)]",
    textClass: "text-white",
  },
};

const order: Priority[] = ["High", "Medium", "Low"];

/**
 * A brutalist stacked bar chart showing the distribution of active tasks
 * across priority levels. Each segment is a vivid accent block with a
 * hard border, and animates its width on mount / data change.
 */
export function PriorityDistribution({ tasks }: PriorityDistributionProps) {
  const active = tasks.filter((t) => !t.done);
  const total = active.length;

  const counts = order.map((p) => ({
    priority: p,
    count: active.filter((t) => t.priority === p).length,
  }));

  return (
    <div className="brutal-card p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="font-display text-[11px] uppercase tracking-[0.2em] text-foreground">
          Priority Breakdown
        </span>
        <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
          {total} active
        </span>
      </div>

      {/* Stacked bar */}
      <div className="flex h-9 w-full border-2 border-border bg-card shadow-brutal-xs">
        {total === 0 ? (
          <div className="flex w-full items-center justify-center">
            <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              No active tasks
            </span>
          </div>
        ) : (
          counts.map(
            ({ priority, count }) =>
              count > 0 && (
                <motion.div
                  key={priority}
                  initial={{ width: 0 }}
                  animate={{
                    width: `${(count / total) * 100}%`,
                  }}
                  transition={{ duration: 0.4, ease: [0.2, 0.7, 0.2, 1] }}
                  className={`flex items-center justify-center border-r-2 border-border last:border-r-0 ${priorityMeta[priority].barClass} ${priorityMeta[priority].textClass}`}
                >
                  {count > 0 && (
                    <span className="font-display text-xs">{count}</span>
                  )}
                </motion.div>
              )
          )
        )}
      </div>

      {/* Legend */}
      <div className="mt-3 flex items-center gap-4">
        {counts.map(({ priority, count }) => (
          <div key={priority} className="flex items-center gap-1.5">
            <span
              className={`size-3 border-2 border-border ${priorityMeta[priority].barClass}`}
            />
            <span className="text-[11px] font-bold uppercase tracking-wider text-foreground">
              {priorityMeta[priority].label}
            </span>
            <span className="font-display text-xs text-muted-foreground">
              {count}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
