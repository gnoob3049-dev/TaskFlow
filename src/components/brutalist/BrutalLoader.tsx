"use client";

import { cn } from "@/lib/utils";

/**
 * Blocky brutalist loader: a row of solid black bars that pulse with
 * mechanical, staggered timing. Used on the boot screen.
 */
export function BrutalLoader({
  className,
  bars = 5,
}: {
  className?: string;
  bars?: number;
}) {
  return (
    <div
      className={cn("flex items-end gap-1.5", className)}
      role="status"
      aria-label="Loading"
    >
      {Array.from({ length: bars }).map((_, i) => (
        <span
          key={i}
          className="block w-3 bg-foreground"
          style={{
            height: 28,
            transformOrigin: "bottom",
            animation: `brutal-bar 1s ease-in-out ${i * 0.12}s infinite`,
          }}
        />
      ))}
    </div>
  );
}
