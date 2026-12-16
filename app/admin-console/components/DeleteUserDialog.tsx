"use client";

import { AlertTriangle, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { AdminStudentRow } from "./types";

interface DeleteUserDialogProps {
  user: AdminStudentRow | null;
  isDeleting: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (user: AdminStudentRow) => Promise<void>;
}

export default function DeleteUserDialog({
  user,
  isDeleting,
  onOpenChange,
  onConfirm,
}: DeleteUserDialogProps) {
  return (
    <Dialog
      open={Boolean(user)}
      onOpenChange={(open) => {
        if (!isDeleting) onOpenChange(open);
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-destructive/10 text-destructive flex items-center justify-center shrink-0">
              <AlertTriangle className="h-4 w-4" />
            </div>
            <DialogTitle className="font-heading text-base font-semibold">
              Delete user permanently?
            </DialogTitle>
          </div>
          <DialogDescription className="text-xs leading-relaxed pt-2">
            This will permanently delete{" "}
            <strong className="text-foreground">
              {user?.fullName || user?.email}
            </strong>{" "}
            ({user?.email}) and erase all their career assessments, reports,
            chat sessions, messages, AI usage, profile, and login account. This
            action cannot be undone.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="gap-2 sm:gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isDeleting}
            onClick={() => onOpenChange(false)}
            className="text-xs cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            disabled={isDeleting || !user}
            onClick={() => {
              if (user) void onConfirm(user);
            }}
            className="text-xs cursor-pointer"
          >
            {isDeleting ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                Delete Permanently
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
