"use client";

import { useEffect, useRef, useState } from "react";
import { SplitFlapDigit } from "@/components/solari/SplitFlapDigit";
import { cn } from "@/lib/utils";

const CHARSET =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 .:-+=/ABCDEFGHIJKLMNOPQRSTUVWXYZ";

function randomChar(): string {
  return CHARSET[Math.floor(Math.random() * CHARSET.length)];
}

/**
 * A "loading" demo row of flaps: each cell rapidly cycles through random
 * characters before settling on the final text, one cell at a time.
 */
export function SplitFlapLoader({
  text,
  cycleDuration = 1400,
  className,
  size = "md",
  repeat = false,
}: {
  text: string;
  cycleDuration?: number;
  className?: string;
  size?: "sm" | "md" | "lg";
  repeat?: boolean;
}) {
  const chars = Array.from(text);
  const [display, setDisplay] = useState<string[]>(() =>
    chars.map(() => randomChar())
  );
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let mounted = true;
    const settleTimes = chars.map(
      (_, i) => (i / Math.max(1, chars.length)) * cycleDuration * 0.75
    );

    const run = () => {
      const startTime = performance.now();
      if (intervalRef.current) clearInterval(intervalRef.current);
      intervalRef.current = setInterval(() => {
        if (!mounted) return;
        const elapsed = performance.now() - startTime;
        setDisplay(
          chars.map((target, i) =>
            elapsed >= settleTimes[i] ? target : randomChar()
          )
        );
      }, 55);

      timeoutRef.current = setTimeout(() => {
        if (!mounted) return;
        if (intervalRef.current) clearInterval(intervalRef.current);
        setDisplay(chars.slice());
        if (repeat) {
          timeoutRef.current = setTimeout(run, 1800);
        }
      }, cycleDuration);
    };

    run();

    return () => {
      mounted = false;
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [text, cycleDuration, repeat]);

  return (
    <span className={cn("inline-flex gap-1", className)} aria-label={text}>
      {chars.map((ch, i) => (
        <SplitFlapDigit
          key={i}
          char={ch === " " ? " " : display[i] ?? ch}
          size={size}
        />
      ))}
    </span>
  );
}
