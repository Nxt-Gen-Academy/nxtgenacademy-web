import Link from "next/link";
import { ArrowRight, BarChart3, Compass, Layers, Target } from "lucide-react";
import type { CareerReport } from "@/lib/ai/report-schema";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const MATCH_ICONS = [BarChart3, Layers, Target];

interface CareerMatchesAndGapsProps {
  hasReport: boolean;
  careerMatches: CareerReport["careerMatches"];
  skillGaps: CareerReport["skillGaps"];
  industry?: string;
  targetTimelineMonths?: number;
  targetRole?: string;
}

export default function CareerMatchesAndGaps({
  hasReport,
  careerMatches,
  skillGaps,
  industry,
  targetTimelineMonths,
  targetRole,
}: CareerMatchesAndGapsProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <section className="lg:col-span-7 space-y-5">
        <div className="space-y-2">
          <h2 className="font-heading text-lg font-medium text-foreground">
            Recommended Career Paths for You
          </h2>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Top AI-matched roles ranked by skill overlap, market fit, and
            transition speed.
          </p>
          {hasReport && (
            <div className="pt-1">
              <Link
                href="/dashboard/reports"
                className="text-xs font-medium text-primary hover:underline inline-flex items-center gap-1"
              >
                View All Career Matches
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>

        {careerMatches.length > 0 ? (
          <div className="space-y-4">
            {careerMatches.map((match, idx) => {
              const Icon = MATCH_ICONS[idx % MATCH_ICONS.length];
              return (
                <div
                  key={match.role}
                  className={cn(
                    "rounded-2xl border bg-card p-5 space-y-3.5 transition-colors",
                    idx === 0
                      ? "border-primary/35"
                      : "border-border/80 hover:border-primary/30"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <Icon className="h-4 w-4" />
                    </div>
                    <h3 className="font-heading text-base font-medium text-foreground leading-snug">
                      {match.role}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {industry && (
                      <Badge
                        variant="secondary"
                        className="rounded-md text-[11px] font-normal"
                      >
                        {industry}
                      </Badge>
                    )}
                    {targetTimelineMonths && (
                      <Badge
                        variant="secondary"
                        className="rounded-md text-[11px] font-normal"
                      >
                        {targetTimelineMonths} Months
                      </Badge>
                    )}
                    <Badge
                      variant="secondary"
                      className="rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/80"
                    >
                      {match.fitScore}% Match
                    </Badge>
                  </div>

                  <p className="text-xs text-muted-foreground leading-relaxed">
                    <span className="font-medium text-foreground">
                      Why it fits:{" "}
                    </span>
                    {match.whyItFits}
                  </p>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border bg-card/50 p-8 text-center">
            <p className="text-sm text-muted-foreground">
              Your personalized career path recommendations will appear here
              once you submit an assessment.
            </p>
          </div>
        )}
      </section>

      <section className="lg:col-span-5 rounded-2xl border border-border/80 bg-card p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1.5">
            <h2 className="font-heading text-lg font-medium text-foreground">
              Skill Gap Analysis
            </h2>
            <p className="text-xs text-muted-foreground">
              {targetRole
                ? `Priority gaps identified for ${targetRole}`
                : "Complete your assessment to benchmark your current skills"}
            </p>
          </div>
          <Compass className="h-4 w-4 text-primary shrink-0 mt-1" />
        </div>

        {skillGaps.length > 0 ? (
          <div className="divide-y divide-border/60">
            {skillGaps.map((gap, idx) => (
              <div
                key={gap.skill}
                className={cn(
                  "space-y-2",
                  idx === 0 ? "pb-4" : "py-4",
                  idx === skillGaps.length - 1 && idx !== 0 && "pb-0"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-sm text-foreground">
                    {gap.skill}
                  </span>
                  <Badge
                    variant="outline"
                    className={cn(
                      "rounded-full text-[10px] capitalize font-medium shrink-0 px-2.5",
                      gap.priority === "high"
                        ? "border-red-200 text-red-700 bg-red-50"
                        : gap.priority === "medium"
                        ? "border-amber-200 text-amber-700 bg-amber-50"
                        : "border-primary/20 text-primary bg-primary/10"
                    )}
                  >
                    {gap.priority}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  <span className="font-medium text-foreground">
                    Why it matters:{" "}
                  </span>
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
    </div>
  );
}
