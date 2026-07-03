"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Zap, Keyboard, Tags, BarChart3, GripVertical, Sparkles } from "lucide-react";
import { BrutalButton } from "@/components/brutalist";

const STORAGE_KEY = "taskflow_onboarding_seen";

const features = [
  {
    icon: GripVertical,
    title: "Drag to Reorder",
    desc: "Grab the grip handle on any task to drag it into a new position. Switch to Manual sort for custom ordering.",
    accent: "bg-[var(--blue)] text-white",
  },
  {
    icon: Tags,
    title: "Tags & Filtering",
    desc: "Add colored tags to tasks. Click any tag chip to instantly filter the board by that tag.",
    accent: "bg-[var(--yellow)] text-black",
  },
  {
    icon: Keyboard,
    title: "Keyboard Shortcuts",
    desc: "Press ⌘K for the command palette, N for a new task, / to search, E to export. Press the keyboard icon for the full list.",
    accent: "bg-[var(--pink)] text-white",
  },
  {
    icon: BarChart3,
    title: "Statistics",
    desc: "Click the chart icon in the header to view completion trends, priority distribution, and tag breakdowns.",
    accent: "bg-foreground text-background",
  },
  {
    icon: Sparkles,
    title: "Subtasks & Archiving",
    desc: "Click a task title to open the detail drawer — add subtasks, archive instead of delete, or duplicate.",
    accent: "bg-[var(--mint)] text-black",
  },
];

export function FeatureHints() {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    try {
      const seen = window.localStorage.getItem(STORAGE_KEY);
      if (!seen) {
        // Small delay so it doesn't flash before the dashboard loads.
        const t = setTimeout(() => setOpen(true), 800);
        return () => clearTimeout(t);
      }
    } catch {
      /* ignore */
    }
  }, []);

  // Listen for a "replay-onboarding" event so a Help button can re-trigger.
  useEffect(() => {
    const handler = () => {
      setIndex(0);
      setOpen(true);
    };
    window.addEventListener("taskflow:replay-onboarding", handler);
    return () => window.removeEventListener("taskflow:replay-onboarding", handler);
  }, []);

  const close = () => {
    setOpen(false);
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      /* ignore */
    }
  };

  const next = () => {
    if (index < features.length - 1) setIndex((i) => i + 1);
    else close();
  };

  const skip = close;

  const f = features[index];
  const Icon = f.icon;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={skip}
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.2, 0.6, 0.2, 1] }}
            className="brutal-card w-full max-w-md overflow-hidden"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="Feature tour"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b-2 border-border bg-[var(--yellow)] px-5 py-3">
              <span className="font-display text-sm uppercase tracking-[0.15em] text-black">
                Welcome · {index + 1}/{features.length}
              </span>
              <button
                type="button"
                onClick={skip}
                aria-label="Skip tour"
                className="brutal-btn flex size-7 items-center justify-center !px-0 bg-card shadow-brutal-xs"
              >
                <X className="size-3.5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6">
              <div
                className={`mb-4 flex size-14 items-center justify-center border-2 border-border ${f.accent}`}
              >
                <Icon className="size-7" strokeWidth={2.5} />
              </div>
              <h3 className="font-display text-xl uppercase tracking-tight">
                {f.title}
              </h3>
              <p className="mt-2 text-sm font-medium leading-relaxed text-muted-foreground">
                {f.desc}
              </p>
            </div>

            {/* Progress dots */}
            <div className="flex items-center justify-center gap-1.5 pb-3">
              {features.map((_, i) => (
                <span
                  key={i}
                  className={`size-2 border-2 border-border ${
                    i === index ? "bg-foreground" : "bg-card"
                  }`}
                />
              ))}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t-2 border-border bg-muted px-5 py-3">
              <BrutalButton size="sm" onClick={skip}>
                Skip
              </BrutalButton>
              <BrutalButton size="sm" variant="primary" onClick={next}>
                {index < features.length - 1 ? "Next" : "Get Started"}
              </BrutalButton>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
