"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Brutalist progress bar: a hard-bordered track with a vivid fill that
 * animates its width. Used in the summary to show completion percentage.
 */
export function ProgressBar({
  value,
  total,
  className,
}: {
  value: number;
  total: number;
  className?: string;
}) {
  const pct = total === 0 ? 0 : Math.round((value / total) * 100);

  return (
    <div
      className={cn(
        "relative h-7 w-full border-2 border-border bg-card shadow-brutal-xs",
        className
      )}
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`Completion: ${pct}%`}
    >
      <motion.div
        className="h-full bg-[var(--yellow)]"
        initial={false}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.5, ease: [0.2, 0.7, 0.2, 1] }}
      >
        {/* hatch pattern overlay for texture */}
        <div
          className="h-full w-full opacity-30"
          style={{
            backgroundImage:
              "repeating-linear-gradient(45deg, #000 0, #000 1px, transparent 1px, transparent 6px)",
          }}
        />
      </motion.div>
      <div className="absolute inset-0 flex items-center justify-between px-2">
        <span className="font-display text-[10px] uppercase tracking-widest text-black mix-blend-multiply">
          Progress
        </span>
        <span className="font-display text-xs text-black mix-blend-multiply">
          {pct}%
        </span>
      </div>
    </div>
  );
}
