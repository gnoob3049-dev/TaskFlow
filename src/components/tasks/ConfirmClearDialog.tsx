"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { BrutalButton } from "@/components/brutalist";

export function ConfirmClearDialog({
  open,
  onOpenChange,
  count,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  count: number;
  onConfirm: () => void;
}) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="brutal-card max-w-md rounded-none border-2 border-border p-0">
        <AlertDialogHeader className="border-b-2 border-border bg-[var(--blue)] px-5 py-4">
          <AlertDialogTitle className="font-display text-xl uppercase tracking-tight text-white">
            Clear Completed?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-xs font-bold uppercase tracking-widest text-white/80">
            This permanently removes {count} completed task{count === 1 ? "" : "s"}.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="px-5 py-5">
          <p className="text-sm font-medium text-foreground">
            This will delete all{" "}
            <span className="font-display uppercase text-foreground">
              {count} completed
            </span>{" "}
            task{count === 1 ? "" : "s"} from your board. Active tasks are
            untouched.
          </p>
        </div>
        <AlertDialogFooter className="flex items-center justify-end gap-3 border-t-2 border-border px-5 py-4">
          <AlertDialogCancel asChild>
            <BrutalButton type="button" variant="default" size="md">
              Cancel
            </BrutalButton>
          </AlertDialogCancel>
          <AlertDialogAction asChild>
            <BrutalButton
              type="button"
              variant="danger"
              size="md"
              onClick={onConfirm}
            >
              Clear {count}
            </BrutalButton>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
