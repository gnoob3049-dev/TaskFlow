"use client";

import { useEffect } from "react";

interface ShortcutHandlers {
  onNew?: () => void;
  onSearch?: () => void;
  onEscape?: () => void;
  onClearCompleted?: () => void;
  onExport?: () => void;
  onRefresh?: () => void;
}

/**
 * Global keyboard shortcuts for the dashboard.
 *  - `n`        → new task
 *  - `/`        → focus search
 *  - `c`        → clear completed
 *  - `e`        → export CSV
 *  - `r`        → refresh
 *  - `Esc`      → close modal/dialog
 *
 * Shortcuts are ignored when the user is typing in an input/textarea/select
 * (except for `Esc`).
 */
export function useKeyboardShortcuts(handlers: ShortcutHandlers) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      // Escape always works
      if (e.key === "Escape") {
        handlers.onEscape?.();
        return;
      }

      if (isTyping || e.metaKey || e.ctrlKey || e.altKey) return;

      switch (e.key.toLowerCase()) {
        case "n":
          e.preventDefault();
          handlers.onNew?.();
          break;
        case "/":
          e.preventDefault();
          handlers.onSearch?.();
          break;
        case "c":
          e.preventDefault();
          handlers.onClearCompleted?.();
          break;
        case "e":
          e.preventDefault();
          handlers.onExport?.();
          break;
        case "r":
          e.preventDefault();
          handlers.onRefresh?.();
          break;
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [handlers]);
}
