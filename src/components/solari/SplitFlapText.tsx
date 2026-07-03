"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface SplitFlapTextProps {
  text: string;
  className?: string;
  /** delay between each character, in seconds */
  stagger?: number;
  /** initial delay before the first character flips, in seconds */
  delay?: number;
  /** per-character flip duration, in seconds */
  duration?: number;
  /** render each character in its own small housing box */
  housing?: boolean;
  as?: React.ElementType;
}

/**
 * Hero-style heading where each character starts rotated on the X axis and
 * flips down into place with a slight stagger — mimicking a split-flap board
 * spinning up.
 */
export function SplitFlapText({
  text,
  className,
  stagger = 0.05,
  delay = 0,
  duration = 0.45,
  housing = false,
  as = "span",
}: SplitFlapTextProps) {
  const Tag = as;
  const chars = Array.from(text);

  return (
    <Tag
      className={cn(
        "inline-flex flex-wrap",
        housing ? "gap-1" : "gap-0",
        className
      )}
      style={{ perspective: 600 }}
    >
      {chars.map((ch, i) => {
        const isSpace = ch === " ";
        return (
          <motion.span
            key={`${i}-${ch}`}
            initial={{ rotateX: -90, opacity: 0, y: -6 }}
            animate={{ rotateX: 0, opacity: 1, y: 0 }}
            transition={{
              duration,
              delay: delay + i * stagger,
              ease: [0.2, 0.7, 0.2, 1],
            }}
            style={{
              display: "inline-block",
              transformOrigin: "center center",
              transformStyle: "preserve-3d",
              minWidth: isSpace ? "0.4em" : undefined,
            }}
            className={cn(
              housing && !isSpace && "digit-housing px-2 py-1",
              "amber-glow"
            )}
          >
            {isSpace ? "\u00A0" : ch}
          </motion.span>
        );
      })}
    </Tag>
  );
}
