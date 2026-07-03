"use client";

import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * A single character cell housed in a small dark "digit housing" box. When the
 * displayed character changes, the new value flips down into place.
 */
export function SplitFlapDigit({
  char,
  className,
  size = "md",
}: {
  char: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const sizing =
    size === "lg"
      ? "h-14 w-10 text-3xl"
      : size === "sm"
        ? "h-7 w-5 text-sm"
        : "h-10 w-7 text-xl";

  return (
    <span
      className={cn("digit-housing px-1", sizing, className)}
      style={{ perspective: 400 }}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={char}
          initial={{ rotateX: -92, opacity: 0, y: -4 }}
          animate={{ rotateX: 0, opacity: 1, y: 0 }}
          exit={{ rotateX: 92, opacity: 0, y: 4 }}
          transition={{ duration: 0.22, ease: [0.2, 0.7, 0.2, 1] }}
          style={{
            display: "inline-block",
            transformOrigin: "center center",
            transformStyle: "preserve-3d",
          }}
        >
          {char}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
