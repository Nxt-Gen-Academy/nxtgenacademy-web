"use client";

import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BrainCircuit,
  CheckCircle2,
  Compass,
  Layers,
  Sparkles,
  Target,
} from "lucide-react";
import type { CareerReport } from "@/lib/ai/report-schema";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export interface DashboardReportSummary {
  id: string;
  readinessScore: number;
  summary: string;
  reportData: CareerReport;
  createdAt: string;
  assessment: {
    targetRole: string;
    currentRole: string;
    industry: string;
    education?: string;
    targetTimelineMonths?: number;
    preferredLearningHoursPerWeek?: number;
  };
}

interface DashboardOverviewProps {
  latestReport: DashboardReportSummary | null;
  loading: boolean;
  userName?: string;
  onStartAssessment: () => void;
}

function getReadinessCopy(score: number) {
  if (score >= 80) {
    return {
      headline: "You are transition ready!",
      badge: "Transition Ready",
      badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    };
  }
  if (score >= 60) {
    return {
      headline: "You are on the right path!",
      badge: "Strong Foundation",
      badgeClass: "bg-primary/10 text-primary border-primary/20",
    };
  }
  return {
    headline: "Great momentum ahead!",
    badge: "Building Momentum",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
  };
}

function DashboardReadinessRing({ score }: { score: number }) {
  const clamped = Math.max(0, Math.min(100, score));
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative h-28 w-28 shrink-0 flex items-center justify-center">
      <svg className="h-28 w-28 -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="8"
          className="text-muted/60"
        />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="text-primary transition-all duration-500"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-heading text-2xl font-semibold text-foreground leading-none">
          {clamped}%
        </span>
        <span className="text-[11px] font-medium text-muted-foreground mt-1">
          Ready
        </span>
      </div>
    </div>
  );
}

export default function DashboardOverview({
  latestReport,
  loading,
  userName,
  onStartAssessment,
}: DashboardOverviewProps) {
  if (loading) {
    return (
      <div className="w-full space-y-6">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <Skeleton className="xl:col-span-8 h-60 rounded-2xl" />
          <Skeleton className="xl:col-span-4 h-60 rounded-2xl" />
        </div>
        <Skeleton className="h-56 w-full rounded-2xl" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Skeleton className="lg:col-span-6 h-64 rounded-2xl" />
          <Skeleton className="lg:col-span-6 h-64 rounded-2xl" />
        </div>
      </div>
    );
  }

  const report = latestReport?.reportData;
  const readinessScore = latestReport?.readinessScore ?? 0;
  const readinessMeta = getReadinessCopy(readinessScore);
  const careerMatches = report?.careerMatches.slice(0, 3) ?? [];
  const skillGaps = report?.skillGaps.slice(0, 4) ?? [];
  const roadmapPhases = report?.roadmap.slice(0, 3) ?? [];
  const firstName = userName?.trim().split(" ")[0];

  const MATCH_ICONS = [BarChart3, Layers, Target];

  return (
    <div className="w-full space-y-10">
      {/* Top Row: Hero Banner (8 cols) + Career Readiness Score (4 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-stretch">
        {/* Hero Banner */}
        <section className="xl:col-span-8 relative overflow-hidden rounded-2xl bg-primary text-primary-foreground p-7 sm:p-9 flex flex-col justify-between min-h-[248px] shadow-sm">
          {/* Subtle Ambient Glow & Dot Pattern */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-16 h-72 w-72 rounded-full bg-[#38bdf8]/25 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-10 -bottom-16 h-56 w-56 rounded-full bg-white/10 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
              backgroundSize: "20px 20px",
            }}
          />

          <div className="relative z-10 max-w-xl space-y-3.5 my-auto">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/12 border border-white/20 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-xs">
              <BrainCircuit className="h-3.5 w-3.5 text-[#38bdf8]" />
              <span>NxtGen AI Career Coach</span>
            </div>

            <h1 className="font-heading text-2xl sm:text-[28px] font-medium tracking-tight text-white leading-[1.2]">
              Your Career. Your Potential.
              <span className="block text-[#7dd3fc] mt-0.5">
                Your Next Move.
              </span>
            </h1>

            <p className="text-sm text-white/85 leading-relaxed max-w-md">
              {firstName ? `${firstName}, discover` : "Discover"} your
              strengths, identify skill gaps, and build a personalized roadmap
              to become industry-ready.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Button
                type="button"
                onClick={onStartAssessment}
                className="rounded-xl bg-white text-primary hover:bg-white/90 font-medium gap-2 shadow-xs cursor-pointer"
              >
                {latestReport
                  ? "Retake Career Assessment"
                  : "Start Career Assessment"}
                <ArrowRight className="h-4 w-4" />
              </Button>

              {latestReport && (
                <Link
                  href="/dashboard/chat"
                  className={cn(
                    buttonVariants({ variant: "ghost" }),
                    "rounded-xl bg-white/10 border border-white/15 text-white hover:bg-white/20 hover:text-white gap-1.5"
                  )}
                >
                  <Sparkles className="h-4 w-4 text-[#7dd3fc]" />
                  Ask AI Coach
                </Link>
              )}
            </div>
          </div>
        </section>

        {/* Career Readiness Score Card */}
        <section className="xl:col-span-4 rounded-2xl border border-border/80 bg-card p-7 flex flex-col justify-between gap-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-heading text-base font-medium text-foreground">
              Career Readiness Score
            </h2>
            {latestReport && (
              <Badge
                variant="outline"
                className={cn(
                  "rounded-full text-[11px] font-medium",
                  readinessMeta.badgeClass
                )}
              >
                {readinessMeta.badge}
              </Badge>
            )}
          </div>

          {latestReport && report ? (
            <>
              <div className="flex items-center gap-5 min-w-0">
                <DashboardReadinessRing score={readinessScore} />
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="font-heading text-sm font-medium text-foreground">
                    {readinessMeta.headline}
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3">
                    {report.scoreExplanation}
                  </p>
                </div>
              </div>

              <Link
                href="/dashboard/reports"
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "w-full rounded-xl justify-center gap-1.5"
                )}
              >
                View Detailed Report
                <ArrowRight className="h-4 w-4" />
              </Link>
            </>
          ) : (
            <div className="space-y-4 py-2">
              <p className="text-xs text-muted-foreground leading-relaxed">
                Complete your Career Assessment to calculate your transition
                readiness score and unlock personalized role recommendations.
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={onStartAssessment}
                className="w-full rounded-xl gap-1.5 cursor-pointer"
              >
                Complete Assessment
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </section>
      </div>

      {/* Middle Row: Recommended Career Paths */}
      <section className="rounded-2xl border border-border/80 bg-card p-7 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-lg font-medium text-foreground">
              Recommended Career Paths for You
            </h2>
            <p className="text-xs text-muted-foreground mt-2">
              Based on your background, skills, and career goals.
            </p>
          </div>
          {latestReport && (
            <Link
              href="/dashboard/reports"
              className="text-xs font-medium text-primary hover:underline inline-flex items-center gap-1"
            >
              View All Career Matches
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>

        {careerMatches.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {careerMatches.map((match, idx) => {
              const Icon = MATCH_ICONS[idx % MATCH_ICONS.length];
              return (
                <div
                  key={match.role}
                  className={cn(
                    "rounded-xl border p-5 space-y-4 flex flex-col justify-between transition-colors",
                    idx === 0
                      ? "border-primary/40 bg-primary/[0.02]"
                      : "border-border/80 bg-background hover:border-primary/30"
                  )}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                          <Icon className="h-4 w-4" />
                        </div>
                        <h3 className="font-heading text-sm font-medium text-foreground leading-snug">
                          {match.role}
                        </h3>
                      </div>
                      <Badge
                        variant="secondary"
                        className="rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/80 shrink-0"
                      >
                        {match.fitScore}% Match
                      </Badge>
                    </div>

                    <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3">
                      {match.whyItFits}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <Badge
                      variant="secondary"
                      className="rounded-md text-[11px] font-normal"
                    >
                      {latestReport?.assessment?.industry || "Tech"}
                    </Badge>
                    <Badge
                      variant="secondary"
                      className="rounded-md text-[11px] font-normal"
                    >
                      {latestReport?.assessment?.targetTimelineMonths
                        ? `${latestReport.assessment.targetTimelineMonths}m plan`
                        : "Targeted"}
                    </Badge>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border p-8 text-center space-y-2">
            <p className="text-sm text-muted-foreground">
              Your personalized career path recommendations will appear here once
              you submit an assessment.
            </p>
          </div>
        )}
      </section>

      {/* Bottom Row: Skill Gap Analysis (6 cols) + Career Roadmap (6 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Skill Gap Analysis */}
        <section className="lg:col-span-6 rounded-2xl border border-border/80 bg-card p-7 sm:p-8 space-y-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-heading text-lg font-medium text-foreground">
                Skill Gap Analysis
              </h2>
              <p className="text-xs text-muted-foreground mt-2">
                {latestReport?.assessment?.targetRole
                  ? `Your current readiness vs. target role requirements (${latestReport.assessment.targetRole})`
                  : "Complete your assessment to benchmark your current skills"}
              </p>
            </div>
            <Compass className="h-4 w-4 text-primary shrink-0 mt-1" />
          </div>

          {skillGaps.length > 0 ? (
            <div className="space-y-4">
              {skillGaps.map((gap) => (
                <div
                  key={gap.skill}
                  className="rounded-xl border border-border/80 bg-background p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-xs sm:text-sm text-foreground">
                      {gap.skill}
                    </span>
                    <Badge
                      variant="outline"
                      className={cn(
                        "rounded-full text-[10px] uppercase font-medium shrink-0",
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
                  <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                    {gap.whyItMatters}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-border p-8 text-center">
              <p className="text-xs text-muted-foreground">
                No skill gap analysis generated yet.
              </p>
            </div>
          )}
        </section>

        {/* Your Career Roadmap */}
        <section className="lg:col-span-6 rounded-2xl border border-border/80 bg-card p-7 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-heading text-lg font-medium text-foreground">
                Your Career Roadmap
              </h2>
              <p className="text-xs text-muted-foreground mt-2">
                A personalized phased plan to move towards your target role.
              </p>
            </div>
            {latestReport && (
              <Link
                href="/dashboard/reports"
                className="text-xs font-medium text-primary hover:underline inline-flex items-center gap-1"
              >
                View Full Roadmap
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>

          {roadmapPhases.length > 0 ? (
            <div className="relative pt-2">
              <div
                aria-hidden="true"
                className="hidden sm:block absolute left-10 right-10 top-6 h-px bg-border"
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 relative">
                {roadmapPhases.map((phase, idx) => (
                  <div
                    key={phase.phase}
                    className="flex sm:flex-col items-start sm:items-center sm:text-center gap-3 sm:gap-2.5"
                  >
                    <div
                      className={cn(
                        "h-8 w-8 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ring-4 ring-card",
                        idx === 0
                          ? "bg-primary text-primary-foreground"
                          : "bg-background border-2 border-border text-muted-foreground"
                      )}
                    >
                      {idx === 0 ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        idx + 1
                      )}
                    </div>
                    <div className="space-y-1 min-w-0">
                      <div className="text-xs font-semibold text-foreground">
                        {phase.timeframe}
                      </div>
                      <div className="text-xs font-medium text-primary line-clamp-1">
                        {phase.phase}
                      </div>
                      <p className="text-[11px] text-muted-foreground leading-relaxed line-clamp-3">
                        {phase.objectives[0] || phase.deliverables[0]}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-border p-8 text-center">
              <p className="text-xs text-muted-foreground">
                Your phased career roadmap will appear here after your first
                assessment.
              </p>
            </div>
          )}

          {latestReport && (
            <div className="pt-2 border-t border-border/60 flex items-center justify-between text-xs text-muted-foreground">
              <span>
                Target:{" "}
                <strong className="font-medium text-foreground">
                  {latestReport.assessment.targetRole}
                </strong>
              </span>
              <span>
                Updated{" "}
                {new Date(latestReport.createdAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                })}
              </span>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
