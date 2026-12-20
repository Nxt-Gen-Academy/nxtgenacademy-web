"use client";

import { useState } from "react";
import {
  Check,
  Loader2,
  MessageSquare,
  Sparkles,
  SquarePen,
  Target,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type {
  AssessmentOption,
  ChatQuota,
  ChatSessionItem,
} from "../types";

interface ChatSessionListProps {
  sessions: ChatSessionItem[];
  assessments: AssessmentOption[];
  quota: ChatQuota | null;
  selectedAssessmentId: string;
  activeSessionId: string | null;
  isCreating: boolean;
  newChatDialogOpen: boolean;
  onNewChatDialogOpenChange: (open: boolean) => void;
  onSelectAssessment: (assessmentId: string) => void;
  onCreateSession: (assessmentId?: string) => Promise<unknown>;
  onSelectSession: (sessionId: string) => void;
  onDeleteSession: (sessionId: string) => Promise<void>;
}

export default function ChatSessionList({
  sessions,
  assessments,
  quota,
  selectedAssessmentId,
  activeSessionId,
  isCreating,
  newChatDialogOpen,
  onNewChatDialogOpenChange,
  onSelectAssessment,
  onCreateSession,
  onSelectSession,
  onDeleteSession,
}: ChatSessionListProps) {
  const [deleteTarget, setDeleteTarget] = useState<ChatSessionItem | null>(
    null
  );
  const [isDeleting, setIsDeleting] = useState(false);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await onDeleteSession(deleteTarget.id);
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleStartSelectedChat = async () => {
    if (!selectedAssessmentId) return;
    const created = await onCreateSession(selectedAssessmentId);
    if (created) {
      onNewChatDialogOpenChange(false);
    }
  };

  return (
    <aside className="flex flex-col h-full border-b lg:border-b-0 lg:border-r border-border/70 bg-gray-50 p-3 space-y-4">
      {/* ChatGPT-style New Chat Button */}
      <Button
        type="button"
        variant="ghost"
        onClick={() => onNewChatDialogOpenChange(true)}
        className="w-full justify-start gap-2.5 h-10 px-3 text-sm font-medium text-foreground hover:bg-background border border-transparent hover:border-border/70 transition-all cursor-pointer"
      >
        <SquarePen className="h-4 w-4 text-primary shrink-0" />
        <span>New chat</span>
      </Button>

      {/* Recents List */}
      <div className="flex-1 min-h-0 flex flex-col space-y-2">
        <div className="px-3 text-[11px] font-medium text-muted-foreground">
          Recents
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto space-y-0.5 pr-0.5">
          {sessions.length === 0 ? (
            <div className="px-3 py-6 text-xs text-muted-foreground flex items-center gap-2">
              <MessageSquare className="h-3.5 w-3.5 shrink-0" />
              <span>No chats yet</span>
            </div>
          ) : (
            sessions.map((item) => {
              const isActive = item.id === activeSessionId;
              return (
                <div
                  key={item.id}
                  className={cn(
                    "group flex items-center justify-between gap-1.5 rounded-xl px-3 py-2 transition-colors",
                    isActive
                      ? "bg-background text-foreground shadow-2xs border border-border/70"
                      : "text-muted-foreground hover:bg-background/70 hover:text-foreground"
                  )}
                >
                  <button
                    type="button"
                    onClick={() => onSelectSession(item.id)}
                    className="min-w-0 flex-1 text-left cursor-pointer"
                  >
                    <div
                      className={cn(
                        "text-xs truncate",
                        isActive
                          ? "font-medium text-foreground"
                          : "font-normal"
                      )}
                    >
                      {item.title}
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    aria-label={`Delete ${item.title}`}
                    className="opacity-70 lg:opacity-0 lg:group-hover:opacity-100 p-1 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all cursor-pointer shrink-0"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {quota && (
          <div className="shrink-0 p-3 pt-1">
            <div className="rounded-xl border border-border/80 bg-card p-3 space-y-2 shadow-2xs">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
                  <Sparkles className="h-3.5 w-3.5 text-primary shrink-0" />
                  Daily Quota
                </span>
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[10px] font-medium tabular-nums border",
                    quota.remaining === 0
                      ? "border-destructive/30 bg-destructive/10 text-destructive"
                      : quota.remaining <= 5
                        ? "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400"
                        : "border-border bg-muted/60 text-foreground"
                  )}
                >
                  {quota.used} / {quota.limit}
                </span>
              </div>

              <Progress
                value={Math.min(
                  100,
                  Math.round((quota.used / quota.limit) * 100)
                )}
                className="h-1.5"
              />

              <div className="flex items-center justify-between text-[10.5px] text-muted-foreground">
                <span>
                  {quota.remaining === 0
                    ? "Limit reached"
                    : `${quota.remaining} left today`}
                </span>
                <span>Resets 00:00 UTC</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Assessment Picker Dialog for New Chat */}
      <Dialog
        open={newChatDialogOpen}
        onOpenChange={(open) => {
          if (!isCreating) onNewChatDialogOpenChange(open);
        }}
      >
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-heading font-medium">
              Select a Career Assessment
            </DialogTitle>
            <DialogDescription className="text-sm leading-relaxed">
              Choose which assessment your AI Career Coach should use as context for this new
              coaching chat.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2.5 max-h-[280px] overflow-y-auto py-1">
            {assessments.map((assessment) => {
              const isSelected = assessment.id === selectedAssessmentId;
              return (
                <button
                  key={assessment.id}
                  type="button"
                  onClick={() => onSelectAssessment(assessment.id)}
                  className={cn(
                    "w-full flex items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition-all cursor-pointer",
                    isSelected
                      ? "border-primary bg-primary/[0.04]"
                      : "border-border/80 bg-background hover:border-primary/40"
                  )}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                      <Target className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <div className="text-sm font-medium text-foreground truncate">
                        {assessment.targetRole}
                      </div>
                      <div className="text-xs text-muted-foreground truncate">
                        {[
                          assessment.currentRole,
                          new Date(assessment.createdAt).toLocaleDateString(
                            "en-IN",
                            {
                              day: "numeric",
                              month: "short",
                            }
                          ),
                        ]
                          .filter(Boolean)
                          .join(" • ")}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Badge
                      variant="secondary"
                      className="rounded-full text-[11px]"
                    >
                      {assessment.readinessScore}/100
                    </Badge>
                    {isSelected && (
                      <Check className="h-4 w-4 text-primary shrink-0" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={isCreating}
              onClick={() => onNewChatDialogOpenChange(false)}
              className="cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={isCreating || !selectedAssessmentId}
              onClick={handleStartSelectedChat}
              className="gap-1.5 cursor-pointer"
            >
              {isCreating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Starting...
                </>
              ) : (
                <>
                  <SquarePen className="h-4 w-4" />
                  Start Chat
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setDeleteTarget(null);
        }}
      >
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-heading font-medium">
              Delete Chat Session?
            </DialogTitle>
            <DialogDescription className="text-sm leading-relaxed">
              This will permanently delete{" "}
              <span className="font-medium text-foreground">
                {deleteTarget?.title}
              </span>{" "}
              and its conversation history.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={isDeleting}
              onClick={() => setDeleteTarget(null)}
              className="cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isDeleting}
              onClick={handleConfirmDelete}
              className="gap-1.5 cursor-pointer"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4" />
                  Delete Chat
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </aside>
  );
}
