"use client";

import { BookOpen } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface StepPreferencesProps {
  careerGoalNote: string;
  onChange: (value: string) => void;
}

export default function StepPreferences({
  careerGoalNote,
  onChange,
}: StepPreferencesProps) {
  return (
    <section className="rounded-2xl border border-border/80 bg-card p-6 sm:p-7 space-y-6">
      <div className="flex items-start gap-3">
        <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
          <BookOpen className="h-4 w-4" />
        </div>
        <div className="space-y-1.5">
          <h2 className="font-heading text-base font-medium text-foreground">
            Learning Preferences
          </h2>
          <p className="text-xs text-muted-foreground">
            Customize how you prefer to learn and share any specific goals.
          </p>
        </div>
      </div>

      <div className="space-y-5 max-w-2xl">
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-foreground">
            Specific Career Goals or Challenges (Optional)
          </Label>
          <Textarea
            rows={4}
            placeholder="E.g., I want to transition into AI Product Management with real portfolio case studies and mock interview prep..."
            value={careerGoalNote}
            onChange={(e) => onChange(e.target.value)}
            className="rounded-xl border-border/80 bg-background text-sm resize-none"
          />
          <p className="text-[11px] text-muted-foreground">
            Any context here helps your AI Career Coach tailor project
            recommendations.
          </p>
        </div>
      </div>
    </section>
  );
}
