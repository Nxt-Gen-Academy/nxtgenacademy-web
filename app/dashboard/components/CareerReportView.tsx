"use client";

import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Compass,
  FolderGit2,
  Layers,
  Lightbulb,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import type { CareerReport } from "@/lib/ai/report-schema";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import SaveRoadmapButton from "./report/SaveRoadmapButton";

interface CareerReportViewProps {
  reportId?: string;
  report: CareerReport;
  targetRole?: string;
  currentRole?: string;
  industry?: string;
  createdAt?: string;
}

function getReadinessLabel(score: number): {
  label: string;
  toneClass: string;
} {
  if (score >= 80) {
    return {
      label: "Transition Ready",
      toneClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    };
  }
  if (score >= 60) {
    return {
      label: "Strong Foundation",
      toneClass: "bg-primary/10 text-primary border-primary/20",
    };
  }
  return {
    label: "Building Momentum",
    toneClass: "bg-amber-50 text-amber-700 border-amber-200",
  };
}

function ReadinessRing({ score }: { score: number }) {
  const clamped = Math.max(0, Math.min(100, score));
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative h-22 w-22 shrink-0 flex items-center justify-center">
      <svg className="h-22 w-22 -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
        <circle
          cx="40"
          cy="40"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="6"
          className="text-muted/60"
        />
        <circle
          cx="40"
          cy="40"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="text-primary transition-all duration-500"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-heading text-xl font-semibold text-foreground leading-none">
          {clamped}
        </span>
        <span className="text-[10px] font-medium text-muted-foreground mt-0.5">
          / 100
        </span>
      </div>
    </div>
  );
}

export default function CareerReportView({
  reportId,
  report,
  targetRole,
  currentRole,
  industry,
  createdAt,
}: CareerReportViewProps) {
  const readiness = getReadinessLabel(report.readinessScore);
  const topMatch = report.careerMatches[0];
  const highPriorityGaps = report.skillGaps.filter(
    (gap) => gap.priority === "high"
  ).length;

  return (
    <div className="space-y-14">
      {/* Executive Header & Readiness Overview */}
      <section className="rounded-2xl border border-border/80 bg-card p-7 sm:p-10 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 xl:col-span-8 min-w-0 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="rounded-full bg-primary/10 text-primary border-0 text-[11px] font-medium px-2.5 py-0.5">
                AI Career Report
              </Badge>
              {createdAt && (
                <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Calendar className="h-3.5 w-3.5" />
                  {new Date(createdAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              )}
              {(currentRole || industry) && (
                <span className="text-xs text-muted-foreground">
                  {[currentRole, industry].filter(Boolean).join(" • ")}
                </span>
              )}
            </div>

            <h2 className="font-heading text-2xl sm:text-3xl font-medium tracking-tight text-foreground">
              {targetRole
                ? `${targetRole} Roadmap`
                : "Personalized Career Roadmap"}
            </h2>

            <p className="text-sm sm:text-[15px] text-foreground/90 leading-relaxed">
              {report.summary}
            </p>
          </div>

          {/* Readiness Score Card */}
          <div className="lg:col-span-5 xl:col-span-4 min-w-0 rounded-2xl border border-border/80 bg-muted/70 p-5 sm:p-6 flex items-start gap-5">
            <ReadinessRing score={report.readinessScore} />
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="text-xs font-medium text-muted-foreground">
                Transition Readiness
              </div>
              <Badge
                variant="outline"
                className={cn(
                  "rounded-full text-[11px] font-medium",
                  readiness.toneClass
                )}
              >
                {readiness.label}
              </Badge>
              <p className="text-xs text-muted-foreground leading-relaxed break-words">
                {report.scoreExplanation}
              </p>
            </div>
          </div>
        </div>

        {/* Quick Overview Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-border/60">
          <div className="rounded-xl bg-muted/70 px-4 py-3.5">
            <div className="text-[11px] font-medium text-muted-foreground">
              Top Role Fit
            </div>
            <div className="mt-1 font-heading text-base font-medium text-foreground truncate">
              {topMatch ? `${topMatch.fitScore}% Match` : "—"}
            </div>
            {topMatch && (
              <div className="text-[11px] text-muted-foreground truncate">
                {topMatch.role}
              </div>
            )}
          </div>

          <div className="rounded-xl bg-muted/70 px-4 py-3.5">
            <div className="text-[11px] font-medium text-muted-foreground">
              Transferable Strengths
            </div>
            <div className="mt-1 font-heading text-base font-medium text-foreground">
              {report.transferableSkills.length} Skills
            </div>
            <div className="text-[11px] text-muted-foreground">
              Ready to leverage
            </div>
          </div>

          <div className="rounded-xl bg-muted/70 px-4 py-3.5">
            <div className="text-[11px] font-medium text-muted-foreground">
              Skill Gaps Identified
            </div>
            <div className="mt-1 font-heading text-base font-medium text-foreground">
              {report.skillGaps.length} Focus Areas
            </div>
            <div className="text-[11px] text-muted-foreground">
              {highPriorityGaps} high priority
            </div>
          </div>

          <div className="rounded-xl bg-muted/70 px-4 py-3.5">
            <div className="text-[11px] font-medium text-muted-foreground">
              Learning Plan
            </div>
            <div className="mt-1 font-heading text-base font-medium text-foreground">
              {report.roadmap.length} Phases
            </div>
            <div className="text-[11px] text-muted-foreground">
              {report.projectIdeas.length} portfolio projects
            </div>
          </div>
        </div>
      </section>

      {/* Recommended Career Matches */}
      <section className="space-y-6">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
              <Target className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-heading text-lg font-medium text-foreground">
                Recommended Career Matches
              </h3>
              <p className="text-xs text-muted-foreground mt-2">
                Roles aligned with your background, skills, and target timeline
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {report.careerMatches.map((match, idx) => (
            <div
              key={match.role}
              className={cn(
                "rounded-2xl border bg-card p-6 space-y-4 transition-colors",
                idx === 0
                  ? "border-primary/35 shadow-2xs"
                  : "border-border/80 hover:border-primary/30"
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-0.5">
                  {idx === 0 && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-primary">
                      <TrendingUp className="h-3 w-3" />
                      Best Fit
                    </span>
                  )}
                  <h4 className="font-heading text-base font-medium text-foreground">
                    {match.role}
                  </h4>
                </div>
                <Badge
                  variant="secondary"
                  className="rounded-full text-xs font-medium text-primary bg-primary/10 shrink-0"
                >
                  {match.fitScore}% Fit
                </Badge>
              </div>

              <Progress value={match.fitScore} className="h-1.5" />

              <p className="text-xs sm:text-[13px] text-muted-foreground leading-relaxed">
                {match.whyItFits}
              </p>

              {match.watchouts.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  {match.watchouts.map((w) => (
                    <div
                      key={w}
                      className="rounded-lg bg-amber-50/70 border border-amber-200/70 px-3 py-2 text-xs text-amber-800 flex items-start gap-2"
                    >
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-600" />
                      <span>{w}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <Separator className="bg-border/60" />

      {/* Transferable Skills & Skill Gaps */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <section className="space-y-5">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-heading text-lg font-medium text-foreground">
                Transferable Skills
              </h3>
              <p className="text-xs text-muted-foreground mt-2">
                Existing strengths you can carry directly into your target role
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {report.transferableSkills.map((item) => (
              <div
                key={item.skill}
                className="rounded-xl border border-border/80 bg-card p-5 space-y-2.5"
              >
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                  <span className="font-heading font-medium text-sm text-foreground">
                    {item.skill}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {item.evidence}
                </p>
                <div className="rounded-lg bg-muted/70 border border-border/80 px-3 py-2 text-xs text-foreground/90">
                  <span className="font-medium text-primary">Relevance: </span>
                  {item.relevance}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-5">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
              <Compass className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-heading text-lg font-medium text-foreground">
                Priority Skill Gaps
              </h3>
              <p className="text-xs text-muted-foreground mt-2">
                Targeted capabilities to build for interview & role readiness
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {report.skillGaps.map((gap) => (
              <div
                key={gap.skill}
                className="rounded-xl border border-border/80 bg-card p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-heading font-medium text-sm text-foreground">
                    {gap.skill}
                  </span>
                  <Badge
                    variant="outline"
                    className={cn(
                      "rounded-full text-[10px] uppercase font-medium px-2.5",
                      gap.priority === "high"
                        ? "border-red-200 text-red-700 bg-red-50"
                        : gap.priority === "medium"
                        ? "border-amber-200 text-amber-700 bg-amber-50"
                        : "border-border text-muted-foreground bg-muted/40"
                    )}
                  >
                    {gap.priority} priority
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {gap.whyItMatters}
                </p>
                <div className="rounded-lg bg-muted/40 px-3 py-2 text-xs text-foreground/90">
                  <span className="font-medium text-foreground">
                    Practice:{" "}
                  </span>
                  {gap.suggestedPractice}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <Separator className="bg-border/60" />

      {/* Phased Learning Roadmap (Timeline) */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
              <Layers className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-heading text-lg font-medium text-foreground">
                Phased Learning Roadmap
              </h3>
              <p className="text-xs text-muted-foreground mt-2">
                Step-by-step execution plan tailored to your weekly schedule
              </p>
            </div>
          </div>

          <SaveRoadmapButton reportId={reportId} />
        </div>

        <div className="relative space-y-6 before:absolute before:left-[17px] before:top-4 before:bottom-4 before:w-px before:bg-border">
          {report.roadmap.map((phase, idx) => (
            <div key={phase.phase} className="relative pl-12">
              <span className="absolute left-0 top-5 h-9 w-9 rounded-full bg-primary text-primary-foreground text-xs font-semibold flex items-center justify-center ring-4 ring-background">
                {idx + 1}
              </span>

              <div className="rounded-2xl border border-border/80 bg-card p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-heading text-base font-medium text-foreground">
                    {phase.phase}
                  </h4>
                  <Badge
                    variant="secondary"
                    className="rounded-full text-xs font-medium"
                  >
                    {phase.timeframe}
                  </Badge>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs sm:text-[13px]">
                  <div className="space-y-2">
                    <div className="font-medium text-foreground text-xs uppercase tracking-wider text-muted-foreground">
                      Objectives
                    </div>
                    <ul className="space-y-1.5 text-muted-foreground">
                      {phase.objectives.map((obj) => (
                        <li key={obj} className="flex items-start gap-2">
                          <ArrowRight className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                          <span>{obj}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <div className="font-medium text-foreground text-xs uppercase tracking-wider text-muted-foreground">
                      Deliverables
                    </div>
                    <ul className="space-y-1.5 text-muted-foreground">
                      {phase.deliverables.map((del) => (
                        <li key={del} className="flex items-start gap-2">
                          <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                          <span>{del}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <Separator className="bg-border/60" />

      {/* Portfolio Project Ideas */}
      <section className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
            <FolderGit2 className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-heading text-lg font-medium text-foreground">
              Portfolio Project Ideas
            </h3>
            <p className="text-xs text-muted-foreground mt-2">
              Hands-on builds to prove your capabilities to hiring managers
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {report.projectIdeas.map((project, idx) => (
            <div
              key={project.title}
              className="rounded-2xl border border-border/80 bg-card p-6 space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-primary font-medium">
                    Project 0{idx + 1}
                  </span>
                </div>
                <h4 className="font-heading text-base font-medium text-foreground">
                  {project.title}
                </h4>
                <p className="text-xs sm:text-[13px] text-muted-foreground leading-relaxed">
                  <span className="font-medium text-foreground">Problem: </span>
                  {project.problem}
                </p>
                <p className="text-xs sm:text-[13px] text-muted-foreground leading-relaxed">
                  <span className="font-medium text-foreground">
                    Deliverable:{" "}
                  </span>
                  {project.deliverable}
                </p>
              </div>

              <div className="pt-2 flex flex-wrap gap-1.5">
                {project.skillsDemonstrated.map((skill) => (
                  <Badge
                    key={skill}
                    variant="secondary"
                    className="rounded-full text-[11px] font-normal"
                  >
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Immediate Next Actions & Disclaimer */}
      <section className="rounded-2xl border border-border/80 bg-muted/70 p-7 sm:p-8 space-y-5">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-primary text-primary-foreground flex items-center justify-center">
            <Lightbulb className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-heading text-base font-medium text-foreground">
              Immediate Next Actions
            </h3>
            <p className="text-xs text-muted-foreground mt-2">
              Start with these high-leverage steps this week
            </p>
          </div>
        </div>

        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs sm:text-[13px] text-foreground">
          {report.nextActions.map((action, idx) => (
            <li
              key={action}
              className="flex items-start gap-3 rounded-xl border border-border/70 bg-background/80 p-4"
            >
              <span className="h-5 w-5 rounded-full bg-primary/10 text-primary text-[11px] font-semibold flex items-center justify-center shrink-0 mt-0.5">
                {idx + 1}
              </span>
              <span className="leading-relaxed">{action}</span>
            </li>
          ))}
        </ul>

        {report.assumptions.length > 0 && (
          <div className="pt-2 space-y-1 text-[11px] text-muted-foreground">
            <span className="font-medium text-foreground/80">Assumptions: </span>
            {report.assumptions.join(" • ")}
          </div>
        )}

        <p className="pt-3 border-t border-border/60 text-[11px] text-muted-foreground leading-relaxed">
          {report.disclaimer}
        </p>
      </section>
    </div>
  );
}
