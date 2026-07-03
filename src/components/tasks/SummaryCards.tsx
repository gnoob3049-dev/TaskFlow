"use client";

import { motion } from "framer-motion";
import { BrutalCounter } from "@/components/brutalist";

interface SummaryCardsProps {
  total: number;
  active: number;
  completed: number;
}

export function SummaryCards({ total, active, completed }: SummaryCardsProps) {
  return (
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
        <span className="font-display text-xs uppercase tracking-[0.2em] text-black">
          {label}
        </span>
        <span className="text-[11px] font-semibold uppercase tracking-widest text-neutral-500">
          {suffix}
        </span>
      </div>
    </motion.div>
  );
}
