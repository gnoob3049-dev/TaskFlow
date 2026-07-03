"use client";

import { cn } from "@/lib/utils";

/**
 * Recessed display housing — a dark panel with a 1px #333 border, inset
 * box-shadow for the "recessed display housing" look, and subtle horizontal
 * vent lines in the background. Used for all major content blocks.
 */
export function DisplayPanel({
  children,
  className,
  as: Tag = "div",
}: {
  children?: React.ReactNode;
  className?: string;
  as?: React.ElementType;
}) {
  return <Tag className={cn("solari-panel", className)}>{children}</Tag>;
}
