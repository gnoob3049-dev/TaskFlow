"use client";

import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface BrutalButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "primary" | "blue" | "danger" | "ink";
  size?: "sm" | "md" | "lg";
}

const sizeClasses: Record<NonNullable<BrutalButtonProps["size"]>, string> = {
  sm: "h-9 px-3 text-xs",
  md: "h-11 px-5 text-sm",
  lg: "h-14 px-7 text-base",
};

/**
 * Brutalist button: thick black border, hard offset shadow, snappy press
 * interaction (translates down-right into its shadow, closing the gap).
 */
export const BrutalButton = forwardRef<HTMLButtonElement, BrutalButtonProps>(
  function BrutalButton(
    { className, variant = "default", size = "md", type, ...props },
    ref
  ) {
    return (
      <button
        ref={ref}
        type={type ?? "button"}
        className={cn(
          "brutal-btn",
          variant === "primary" && "brutal-btn-primary",
          variant === "blue" && "brutal-btn-blue",
          variant === "danger" && "brutal-btn-danger",
          variant === "ink" && "brutal-btn-ink",
          sizeClasses[size],
          className
        )}
        {...props}
      />
    );
  }
);
