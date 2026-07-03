"use client";

import { cn } from "@/lib/utils";

/**
 * A horizontal marquee strip of bold uppercase text on a vivid background —
 * a classic brutalist ticker. Duplicates content for a seamless loop.
 */
export function BrutalMarquee({
  items,
  className,
  accent = "yellow",
}: {
  items: string[];
  className?: string;
  accent?: "yellow" | "blue" | "pink" | "ink";
}) {
  const bg =
    accent === "yellow"
      ? "bg-[var(--yellow)] text-black"
      : accent === "blue"
        ? "bg-[var(--blue)] text-white"
        : accent === "pink"
          ? "bg-[var(--pink)] text-white"
          : "bg-foreground text-background";

  const loop = [...items, ...items];

  return (
    <div
      className={cn(
        "marquee-pause w-full overflow-hidden border-y-2 border-border py-2",
        bg,
        className
      )}
    >
      <div className="animate-brutal-marquee flex w-max items-center gap-6 whitespace-nowrap">
        {loop.map((item, i) => (
          <span
            key={i}
            className="flex items-center gap-6 text-sm font-bold uppercase tracking-[0.15em]"
          >
            {item}
            <span aria-hidden className="text-base">
              ✦
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
