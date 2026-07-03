"use client";

import { useEffect, useRef, useState } from "react";
import { SplitFlapDigit } from "@/components/solari/SplitFlapDigit";
import { cn } from "@/lib/utils";

/**
 * Renders a number as a row of digit housings (zero-padded to `digits`).
 * When `value` changes, it counts up/down to the new value and each digit
 * flips into place.
 */
export function SplitFlapCounter({
  value,
  digits = 3,
  duration = 800,
  className,
  size = "md",
}: {
  value: number;
  digits?: number;
  duration?: number;
  className?: string;
  size?: "sm" | "md" | "lg";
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
      // ease-out
      const eased = 1 - Math.pow(1 - t, 3);
      const current = Math.round(from + (to - from) * eased);
      setDisplay(current);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(animate);
      } else {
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

  const str = Math.max(0, display).toString().padStart(digits, "0");
  const chars = Array.from(str);

  return (
    <span className={cn("inline-flex gap-1", className)}>
      {chars.map((ch, i) => (
        <SplitFlapDigit key={i} char={ch} size={size} />
      ))}
    </span>
  );
}
