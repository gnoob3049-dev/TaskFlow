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

export function ConfirmDeleteDialog({
  open,
  onOpenChange,
  title,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  onConfirm: () => void;
}) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="brutal-card max-w-md rounded-none border-2 border-border p-0">
        <AlertDialogHeader className="border-b-2 border-border bg-[var(--pink)] px-5 py-4">
          <AlertDialogTitle className="font-display text-xl uppercase tracking-tight text-white">
            Delete Task?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-xs font-bold uppercase tracking-widest text-white/80">
            This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="px-5 py-5">
          <p className="text-sm font-medium text-foreground">
            You are about to delete{" "}
            <span className="font-display uppercase text-foreground">
              &ldquo;{title}&rdquo;
            </span>
            .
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
              Delete
            </BrutalButton>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
