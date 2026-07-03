"use client";

import { cn } from "@/lib/utils";

/** Thick 2px solid black rule. */
export function BrutalDivider({ className }: { className?: string }) {
  return <hr className={cn("brutal-divider", className)} />;
}
