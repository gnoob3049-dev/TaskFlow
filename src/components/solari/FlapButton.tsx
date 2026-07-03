"use client";

import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface FlapButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "primary" | "danger";
  size?: "sm" | "md" | "lg";
}

const sizeClasses: Record<NonNullable<FlapButtonProps["size"]>, string> = {
  sm: "h-8 px-3 text-xs",
  md: "h-10 px-5 text-sm",
  lg: "h-12 px-7 text-base",
};

/**
 * A button styled as a single flap row — dark background, amber text, hover
 * lightens slightly as if the flap is being pressed.
 */
export const FlapButton = forwardRef<HTMLButtonElement, FlapButtonProps>(
  function FlapButton(
    { className, variant = "default", size = "md", type, ...props },
    ref
  ) {
    return (
      <button
        ref={ref}
        type={type ?? "button"}
        className={cn(
          "flap-btn",
          variant === "primary" && "flap-btn-primary",
          variant === "danger" && "flap-btn-danger",
          sizeClasses[size],
          className
        )}
        {...props}
      />
    );
  }
);
