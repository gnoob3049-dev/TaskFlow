"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Big bold count-up number inside a hard-shadow index-card. The number uses
 * the heavy display font; the whole card sits on a solid offset black shadow.
 */
export function BrutalCounter({
  value,
  duration = 700,
  className,
  accent = "none",
}: {
  value: number;
  duration?: number;
  className?: string;
  accent?: "none" | "yellow" | "blue" | "pink" | "ink";
}) {
  const [display, setDisplay] = useState(value);
  const fromRef = useRef(value);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const from = fromRef.current;
    const to = value;
    if (from === to) return;
    const start = performance.now();
    const animate = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(from + (to - from) * eased));
      if (t < 1) rafRef.current = requestAnimationFrame(animate);
      else {
        fromRef.current = to;
        setDisplay(to);
      }
    };
    rafRef.current = requestAnimationFrame(animate);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      fromRef.current = to;
    };
  }, [value, duration]);

  const accentBar =
    accent === "yellow"
      ? "bg-[var(--yellow)]"
      : accent === "blue"
        ? "bg-[var(--blue)]"
        : accent === "pink"
          ? "bg-[var(--pink)]"
          : accent === "ink"
            ? "bg-foreground"
            : "bg-card";

  return (
    <div className={cn("brutal-card relative overflow-hidden", className)}>
      {/* accent strip across the top */}
      <div className={cn("h-3 w-full border-b-2 border-border", accentBar)} />
      <div className="flex flex-col items-center justify-center px-4 py-4 sm:py-5">
        <motion.span
          key={display}
          initial={{ y: 8, opacity: 0.4 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.12, ease: "easeOut" }}
          className="font-display text-5xl leading-none text-foreground sm:text-7xl"
        >
          {String(Math.max(0, display)).padStart(2, "0")}
        </motion.span>
      </div>
    </div>
  );
}
