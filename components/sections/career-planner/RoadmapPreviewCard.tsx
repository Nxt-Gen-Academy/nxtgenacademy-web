"use client";

import {
  BookOpen,
  Code2,
  GraduationCap,
  Lightbulb,
  Rocket,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { EXPERIENCE_NOTES, type GoalData } from "./data";

interface RoadmapPreviewCardProps {
  currentRole: string;
  targetGoal: string;
  goalData: GoalData;
  durationMonths: number;
  expIndex: number;
  lo: number;
  hi: number;
  td: number;
  y3Low: number;
  y3High: number;
  growthPercent: number;
  todayWidth: number;
  year1Width: number;
  year3Width: number;
}

export default function RoadmapPreviewCard({
  currentRole,
  targetGoal,
  goalData,
  durationMonths,
  expIndex,
  lo,
  hi,
  td,
  y3Low,
  y3High,
  growthPercent,
  todayWidth,
  year1Width,
  year3Width,
}: RoadmapPreviewCardProps) {
  return (
    <div className="lg:col-span-7 bg-muted/40 dark:bg-card/60 border border-border/70 rounded-2xl p-6 sm:p-8 relative">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-semibold text-primary">
          <Sparkles className="h-3.5 w-3.5" />
          Your Personalized Roadmap
        </span>
        <span className="text-xs font-mono text-muted-foreground">
          Target: ₹{lo}L – ₹{hi}L CTC
        </span>
      </div>

      <h3 className="font-heading text-2xl sm:text-3xl font-medium tracking-tight text-foreground mb-1">
        {currentRole || "Select Role"}{" "}
        <span className="text-primary font-medium">→ {targetGoal}</span>
      </h3>
      <p className="text-xs sm:text-sm text-muted-foreground mb-6">
        Higher Impact Roles &nbsp;|&nbsp; Better Earning Potential
      </p>

      <div className="space-y-4 border-t border-border/60 pt-4">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0 border border-primary/20">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-xs font-mono uppercase tracking-wider text-muted-foreground font-semibold">
              Recommended Program
            </h4>
            <p className="text-sm sm:text-base font-medium text-foreground">
              {goalData.prog}{" "}
              <span className="text-primary font-semibold">
                ({durationMonths} Months)
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0 border border-sky-400/20">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-xs font-mono uppercase tracking-wider text-muted-foreground font-semibold">
              Skills You&apos;ll Build
            </h4>
            <p className="text-sm font-medium text-foreground mt-0.5">
              {goalData.skills}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0 border border-indigo-400/20">
            <Code2 className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-xs font-mono uppercase tracking-wider text-muted-foreground font-semibold">
              Portfolio Projects
            </h4>
            <p className="text-sm font-medium text-foreground mt-0.5">
              {goalData.proj}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-400/20">
            <Rocket className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-xs font-mono uppercase tracking-wider text-muted-foreground font-semibold">
              Career Outcome
            </h4>
            <p className="text-sm font-medium text-foreground mt-0.5">
              {goalData.out}
            </p>
          </div>
        </div>

        <div className="border-t border-border/60 pt-4 mt-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-emerald-500" />
              <h4 className="text-sm font-semibold text-foreground">
                Package Growth
              </h4>
            </div>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              +{growthPercent}% on average
            </span>
          </div>

          <div className="space-y-2.5">
            <div>
              <div className="flex justify-between text-xs text-muted-foreground mb-1">
                <span>Today (typical)</span>
                <span className="font-semibold text-foreground">₹{td} LPA</span>
              </div>
              <div className="h-2 rounded-full bg-border/60 overflow-hidden">
                <div
                  className="h-full bg-muted-foreground/40 rounded-full transition-all duration-500"
                  style={{ width: `${todayWidth}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs text-muted-foreground mb-1">
                <span>After the program (year 1)</span>
                <span className="font-semibold text-primary">
                  ₹{lo} – ₹{hi} LPA
                </span>
              </div>
              <div className="h-2 rounded-full bg-border/60 overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-500"
                  style={{ width: `${year1Width}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs text-muted-foreground mb-1">
                <span>In 3 years with growth</span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                  ₹{y3Low} – ₹{y3High} LPA
                </span>
              </div>
              <div className="h-2 rounded-full bg-border/60 overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                  style={{ width: `${year3Width}%` }}
                />
              </div>
            </div>
          </div>

          <p className="text-[11px] text-muted-foreground leading-normal mt-2.5 italic">
            Indicative ranges in LPA for strong performers. Actual offers vary
            by company, city, skills and interview performance.
          </p>
        </div>

        <div className="flex items-start gap-3.5 border-t border-border/60 pt-4">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 border border-amber-400/20">
            <Lightbulb className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-xs font-mono uppercase tracking-wider text-muted-foreground font-semibold">
              For your level
            </h4>
            <p className="text-xs sm:text-sm text-foreground/90 font-medium mt-0.5">
              {EXPERIENCE_NOTES[expIndex]}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap pt-3 border-t border-border/60 text-xs font-medium">
          <span className="px-2.5 py-1 rounded-lg bg-background border border-border/80 text-foreground">
            {currentRole || "Current Role"}
          </span>
          <span className="text-muted-foreground">→</span>
          <span className="px-2.5 py-1 rounded-lg bg-background border border-border/80 text-foreground">
            Learn
          </span>
          <span className="text-muted-foreground">→</span>
          <span className="px-2.5 py-1 rounded-lg bg-background border border-border/80 text-foreground">
            Build
          </span>
          <span className="text-muted-foreground">→</span>
          <span className="px-2.5 py-1 rounded-lg bg-background border border-border/80 text-foreground">
            Practice
          </span>
          <span className="text-muted-foreground">→</span>
          <span className="px-2.5 py-1 rounded-lg bg-primary text-primary-foreground font-semibold">
            {targetGoal}
          </span>
        </div>
      </div>
    </div>
  );
}
