"use client";

import { cn } from "@/lib/utils";

interface BrutalCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** enable tactile press-into-shadow on hover/active */
  pressable?: boolean;
  as?: React.ElementType;
}

/**
 * Index-card surface: white, thick 2px black border, hard offset shadow.
 * Optionally pressable — translates into its own shadow on interaction.
 */
export function BrutalCard({
  children,
  className,
  pressable = false,
  as: Tag = "div",
  ...props
}: BrutalCardProps) {
  return (
    <Tag
      className={cn("brutal-card", pressable && "brutal-press", className)}
      {...props}
    >
      {children}
    </Tag>
  );
}
