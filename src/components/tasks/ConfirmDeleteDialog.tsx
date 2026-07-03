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
import { FlapButton } from "@/components/solari/FlapButton";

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
      <AlertDialogContent className="solari-panel max-w-md rounded-md border-[#333] p-0">
        <AlertDialogHeader className="border-b border-[#333] px-5 py-4">
          <AlertDialogTitle className="amber-glow uppercase tracking-[0.15em]">
            Remove Entry?
          </AlertDialogTitle>
          <AlertDialogDescription className="amber-muted text-xs uppercase tracking-widest">
            This action cannot be undone. The flap will be cleared permanently.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="px-5 py-4">
          <p className="text-sm text-amber/80">
            You are about to remove{" "}
            <span className="amber-glow text-amber">&ldquo;{title}&rdquo;</span>.
          </p>
        </div>
        <AlertDialogFooter className="flex items-center justify-end gap-3 border-t border-[#333] px-5 py-4">
          <AlertDialogCancel asChild>
            <FlapButton type="button" variant="default" size="md">
              Cancel
            </FlapButton>
          </AlertDialogCancel>
          <AlertDialogAction asChild>
            <FlapButton
              type="button"
              variant="danger"
              size="md"
              onClick={onConfirm}
            >
              Remove
            </FlapButton>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
