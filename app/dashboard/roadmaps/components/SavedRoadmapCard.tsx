"use client";

import { useState } from "react";
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  FolderGit2,
  Loader2,
  Trash2,
} from "lucide-react";
import type { CareerReport } from "@/lib/ai/report-schema";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

export interface SavedRoadmapRecord {
  id: string;
  reportId: string | null;
  title: string;
  targetRole: string;
  timelineMonths: number;
  roadmapData: {
    roadmap: CareerReport["roadmap"];
    projectIdeas: CareerReport["projectIdeas"];
  };
  completedSteps: string[];
  createdAt: string;
  updatedAt: string;
}

interface SavedRoadmapCardProps {
  roadmap: SavedRoadmapRecord;
  defaultExpanded?: boolean;
  isUpdating: boolean;
  isDeleting: boolean;
  onToggleStep: (roadmap: SavedRoadmapRecord, stepId: string) => void;
  onDelete: (roadmapId: string) => Promise<void>;
}

function collectAllStepIds(roadmap: SavedRoadmapRecord): string[] {
  const ids: string[] = [];
  const phases = roadmap.roadmapData?.roadmap ?? [];
  const projects = roadmap.roadmapData?.projectIdeas ?? [];

  phases.forEach((phase, pIdx) => {
    phase.objectives.forEach((_obj, oIdx) => {
      ids.push(`phase-${pIdx}-obj-${oIdx}`);
    });
    phase.deliverables.forEach((_del, dIdx) => {
      ids.push(`phase-${pIdx}-del-${dIdx}`);
    });
  });

  projects.forEach((_proj, jIdx) => {
    ids.push(`project-${jIdx}`);
  });

  return ids;
}

export default function SavedRoadmapCard({
  roadmap,
  defaultExpanded = false,
  isUpdating,
  isDeleting,
  onToggleStep,
  onDelete,
}: SavedRoadmapCardProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const phases = roadmap.roadmapData?.roadmap ?? [];
  const projects = roadmap.roadmapData?.projectIdeas ?? [];
  const allStepIds = collectAllStepIds(roadmap);
  const completedSet = new Set(roadmap.completedSteps ?? []);
  const completedCount = allStepIds.filter((id) => completedSet.has(id)).length;
  const totalCount = allStepIds.length;
  const progressPercent =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <>
      <div className="rounded-2xl border border-border/80 bg-card overflow-hidden">
        {/* Card Header */}
        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-heading text-base sm:text-lg font-medium text-foreground truncate">
                  {roadmap.title}
                </h2>
                <Badge
                  variant="outline"
                  className="rounded-full text-[11px] border-primary/25 bg-primary/5 text-primary"
                >
                  {roadmap.targetRole}
                </Badge>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  {roadmap.timelineMonths}-month plan
                </span>
                <span>•</span>
                <span>{phases.length} phases</span>
                {projects.length > 0 && (
                  <>
                    <span>•</span>
                    <span>{projects.length} portfolio projects</span>
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Delete saved roadmap"
                onClick={() => setConfirmDeleteOpen(true)}
                className="h-8 w-8 text-muted-foreground hover:text-destructive cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setExpanded((prev) => !prev)}
                className="h-8 text-xs gap-1 cursor-pointer"
              >
                {expanded ? (
                  <>
                    Hide
                    <ChevronUp className="h-3.5 w-3.5" />
                  </>
                ) : (
                  <>
                    Track
                    <ChevronDown className="h-3.5 w-3.5" />
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">
                Milestone progress ({completedCount} of {totalCount} completed)
              </span>
              <span className="font-medium text-foreground tabular-nums">
                {progressPercent}%
              </span>
            </div>
            <Progress value={progressPercent} className="h-2" />
          </div>
        </div>

        {/* Expanded Interactive Checklist */}
        {expanded && (
          <div className="border-t border-border/70 bg-muted/25 p-5 sm:p-6 space-y-6">
            {/* Phases */}
            <div className="space-y-4">
              {phases.map((phase, pIdx) => (
                <div
                  key={`${phase.phase}-${pIdx}`}
                  className="rounded-xl border border-border/80 bg-card p-4 sm:p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="h-6 w-6 rounded-full bg-primary text-primary-foreground text-[11px] font-semibold flex items-center justify-center shrink-0">
                        {pIdx + 1}
                      </span>
                      <h3 className="font-heading text-sm font-medium text-foreground">
                        {phase.phase}
                      </h3>
                    </div>
                    <Badge
                      variant="secondary"
                      className="rounded-full text-[11px]"
                    >
                      {phase.timeframe}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                        Objectives
                      </p>
                      <div className="space-y-2">
                        {phase.objectives.map((obj, oIdx) => {
                          const stepId = `phase-${pIdx}-obj-${oIdx}`;
                          const checked = completedSet.has(stepId);
                          return (
                            <label
                              key={stepId}
                              className="flex items-start gap-2.5 text-xs leading-relaxed cursor-pointer select-none"
                            >
                              <Checkbox
                                checked={checked}
                                disabled={isUpdating}
                                onCheckedChange={() =>
                                  onToggleStep(roadmap, stepId)
                                }
                                className="mt-0.5"
                              />
                              <span
                                className={cn(
                                  checked
                                    ? "line-through text-muted-foreground"
                                    : "text-foreground"
                                )}
                              >
                                {obj}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                        Deliverables
                      </p>
                      <div className="space-y-2">
                        {phase.deliverables.map((del, dIdx) => {
                          const stepId = `phase-${pIdx}-del-${dIdx}`;
                          const checked = completedSet.has(stepId);
                          return (
                            <label
                              key={stepId}
                              className="flex items-start gap-2.5 text-xs leading-relaxed cursor-pointer select-none"
                            >
                              <Checkbox
                                checked={checked}
                                disabled={isUpdating}
                                onCheckedChange={() =>
                                  onToggleStep(roadmap, stepId)
                                }
                                className="mt-0.5"
                              />
                              <span
                                className={cn(
                                  checked
                                    ? "line-through text-muted-foreground"
                                    : "text-foreground"
                                )}
                              >
                                {del}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Portfolio Projects */}
            {projects.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-medium text-foreground">
                  <FolderGit2 className="h-4 w-4 text-primary" />
                  <span>Portfolio Projects</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {projects.map((project, jIdx) => {
                    const stepId = `project-${jIdx}`;
                    const checked = completedSet.has(stepId);
                    return (
                      <div
                        key={stepId}
                        className="rounded-xl border border-border/80 bg-card p-4 space-y-2.5"
                      >
                        <label className="flex items-start gap-2.5 cursor-pointer select-none">
                          <Checkbox
                            checked={checked}
                            disabled={isUpdating}
                            onCheckedChange={() =>
                              onToggleStep(roadmap, stepId)
                            }
                            className="mt-0.5"
                          />
                          <div className="space-y-1 min-w-0">
                            <p
                              className={cn(
                                "text-xs font-medium leading-snug",
                                checked
                                  ? "line-through text-muted-foreground"
                                  : "text-foreground"
                              )}
                            >
                              {project.title}
                            </p>
                            <p className="text-[11px] text-muted-foreground leading-relaxed">
                              {project.deliverable}
                            </p>
                          </div>
                        </label>
                        {project.skillsDemonstrated?.length > 0 && (
                          <div className="flex flex-wrap gap-1 pl-6">
                            {project.skillsDemonstrated.slice(0, 4).map((s) => (
                              <Badge
                                key={s}
                                variant="secondary"
                                className="rounded-full text-[10px] font-normal"
                              >
                                {s}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={confirmDeleteOpen}
        onOpenChange={(open) => {
          if (!isDeleting) setConfirmDeleteOpen(open);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-base font-medium">
              Remove saved roadmap?
            </DialogTitle>
            <DialogDescription className="text-xs leading-relaxed">
              This will remove{" "}
              <strong className="text-foreground">{roadmap.title}</strong> and
              its tracked progress from Saved Roadmaps. Your original Career
              Report will remain intact.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isDeleting}
              onClick={() => setConfirmDeleteOpen(false)}
              className="text-xs cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              disabled={isDeleting}
              onClick={async () => {
                await onDelete(roadmap.id);
                setConfirmDeleteOpen(false);
              }}
              className="text-xs cursor-pointer"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                  Removing...
                </>
              ) : (
                "Remove"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
