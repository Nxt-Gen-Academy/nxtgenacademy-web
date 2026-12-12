"use client";

import {
  Briefcase,
  Building2,
  Calendar,
  Clock,
  GraduationCap,
  Heart,
  Layers,
  Pencil,
  Target,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { AssessmentState } from "../../data";

interface StepReviewProps {
  formState: AssessmentState;
  resolvedIndustry: string;
  onEdit: () => void;
}

export default function StepReview({
  formState,
  resolvedIndustry,
  onEdit,
}: StepReviewProps) {
  const backgroundItems = [
    { icon: GraduationCap, label: "Education", value: formState.education },
    { icon: Briefcase, label: "Current Role", value: formState.currentRole },
    { icon: Building2, label: "Industry", value: resolvedIndustry },
  ];

  return (
    <div className="rounded-2xl border border-border/80 bg-card p-6 sm:p-7 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border/60">
        <div className="space-y-1">
          <h2 className="font-heading text-base font-medium text-foreground">
            Assessment Summary
          </h2>
          <p className="text-xs text-muted-foreground">
            Verify your details before generating your personalized AI Career
            Report.
          </p>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onEdit}
          className="text-xs text-muted-foreground hover:text-foreground gap-1.5 cursor-pointer"
        >
          <Pencil className="h-3.5 w-3.5" />
          Edit Details
        </Button>
      </div>

      <div className="rounded-xl border border-primary/20 bg-primary/[0.04] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="h-10 w-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shrink-0">
            <Target className="h-5 w-5" />
          </div>
          <div className="min-w-0 space-y-0.5">
            <div className="text-xs text-muted-foreground">Target Career</div>
            <div className="font-heading text-base font-medium text-primary truncate">
              {formState.targetCareer}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant="secondary"
            className="rounded-full text-xs font-normal gap-1.5 px-3 py-1 bg-background border border-border/70"
          >
            <Clock className="h-3 w-3 text-primary" />
            {formState.learningHours}
          </Badge>
          <Badge
            variant="secondary"
            className="rounded-full text-xs font-normal gap-1.5 px-3 py-1 bg-background border border-border/70"
          >
            <Calendar className="h-3 w-3 text-primary" />
            {formState.timeline}
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {backgroundItems.map((item) => {
          const ItemIcon = item.icon;
          return (
            <div
              key={item.label}
              className="rounded-xl border border-border/80 bg-background p-4 flex items-start gap-3"
            >
              <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                <ItemIcon className="h-4 w-4" />
              </div>
              <div className="min-w-0 space-y-1">
                <div className="text-xs text-muted-foreground">
                  {item.label}
                </div>
                <div className="text-sm font-medium text-foreground leading-snug">
                  {item.value}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2 border-t border-border/60">
        <div className="space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Layers className="h-3.5 w-3.5 text-primary" />
            <span>Selected Skills ({formState.skills.length})</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {formState.skills.map((s) => (
              <Badge
                key={s}
                variant="secondary"
                className="rounded-md font-normal text-xs"
              >
                {s}
              </Badge>
            ))}
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Heart className="h-3.5 w-3.5 text-primary" />
            <span>Career Interests ({formState.interests.length})</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {formState.interests.map((interest) => (
              <Badge
                key={interest}
                variant="outline"
                className="rounded-md font-normal text-xs bg-background"
              >
                {interest}
              </Badge>
            ))}
          </div>
        </div>
      </div>

      {formState.careerGoalNote.trim() && (
        <div className="rounded-xl border border-border/70 bg-muted/20 p-4 space-y-1.5">
          <div className="text-xs text-muted-foreground">
            Additional Goal Context
          </div>
          <p className="text-xs sm:text-sm text-foreground/90 leading-relaxed">
            {formState.careerGoalNote}
          </p>
        </div>
      )}
    </div>
  );
}
