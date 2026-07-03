"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface BrutalHeadingProps {
  text: string;
  className?: string;
  /** delay between each word/char, in seconds */
  stagger?: number;
  /** initial delay, in seconds */
  delay?: number;
  /** split mode: words or chars */
  split?: "words" | "chars";
  as?: React.ElementType;
}

/**
 * Oversized, heavy display heading (Archivo Black). Words/chars slide up
 * into place with a snappy, mechanical stagger — brutalist motion.
 */
export function BrutalHeading({
  text,
  className,
  stagger = 0.05,
  delay = 0,
  split = "words",
  as = "span",
}: BrutalHeadingProps) {
  const Tag = as;
  const tokens = split === "chars" ? Array.from(text) : text.split(" ");

  return (
    <Tag className={cn("flex flex-wrap", className)}>
      {tokens.map((tk, i) => (
        <motion.span
          key={`${i}-${tk}`}
          initial={{ opacity: 0, y: "0.5em" }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.18,
            delay: delay + i * stagger,
            ease: [0.2, 0.6, 0.2, 1],
          }}
          className="inline-block"
          style={{ willChange: "transform" }}
        >
          {split === "words" && i < tokens.length - 1 ? `${tk}\u00A0` : tk}
        </motion.span>
      ))}
    </Tag>
  );
}
