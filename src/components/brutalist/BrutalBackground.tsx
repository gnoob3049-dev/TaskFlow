"use client";

import { cn } from "@/lib/utils";

/**
 * Brutalist page background: off-white paper with a subtle black dot grid.
 * Elements feel like physical stickers/index cards placed on a digital canvas.
 */
export function BrutalBackground({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("brutal-bg min-h-screen w-full overflow-x-hidden", className)}>
      {children}
    </div>
  );
}
