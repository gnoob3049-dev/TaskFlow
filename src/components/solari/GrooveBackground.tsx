"use client";

import { cn } from "@/lib/utils";

/**
 * Full-page split-flap departure board background:
 * charcoal-black with subtle horizontal groove lines + a soft amber ambient
 * glow behind the main display panel.
 */
export function GrooveBackground({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("solari-bg min-h-screen w-full", className)}>
      {children}
    </div>
  );
}
