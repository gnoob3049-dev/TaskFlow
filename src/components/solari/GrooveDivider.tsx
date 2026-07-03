"use client";

import { cn } from "@/lib/utils";

/**
 * Physical groove divider — a 1px line with a groove shadow (light on top,
 * dark on bottom, like a machined physical groove).
 */
export function GrooveDivider({ className }: { className?: string }) {
  return <hr className={cn("groove-divider", className)} />;
}
