"use client";

import { motion } from "framer-motion";
import { SplitFlapCounter } from "@/components/solari/SplitFlapCounter";
import { cn } from "@/lib/utils";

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
        digits={3}
        accent="amber"
        delay={0}
      />
      <SummaryCard
        label="Active"
        value={active}
        digits={3}
        accent="amber"
        delay={0.12}
      />
      <SummaryCard
        label="Completed"
        value={completed}
        digits={3}
        accent="amber"
        delay={0.24}
      />
    </div>
  );
}

function SummaryCard({
  label,
  value,
  digits,
  accent,
  delay,
}: {
  label: string;
  value: number;
  digits: number;
  accent: "amber";
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: "easeOut" }}
      className="solari-panel flex flex-col gap-3 rounded-md p-4 sm:p-5"
    >
      <div className="flex items-center justify-between">
        <span className="amber-muted text-[11px] uppercase tracking-[0.25em]">
          {label}
        </span>
        <span className="amber-dim text-[10px] uppercase tracking-widest">
          ●●●
        </span>
      </div>
      <div className="flex items-center justify-center py-1">
        <SplitFlapCounter
          value={value}
          digits={digits}
          size="lg"
          duration={900}
        />
      </div>
      <div className="groove-divider" />
      <div className="flex items-center justify-between text-[10px] uppercase tracking-widest">
        <span className={cn("amber-dim")}>Entries</span>
        <span className={cn("amber-muted")}>
          {value === 1 ? "1 record" : `${value} records`}
        </span>
      </div>
    </motion.div>
  );
}
