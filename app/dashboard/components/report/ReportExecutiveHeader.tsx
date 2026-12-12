import { Calendar } from "lucide-react";
import type { CareerReport } from "@/lib/ai/report-schema";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import ReadinessRing from "../overview/ReadinessRing";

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

interface ReportExecutiveHeaderProps {
  report: CareerReport;
  targetRole?: string;
  currentRole?: string;
  industry?: string;
  createdAt?: string;
}

export default function ReportExecutiveHeader({
  report,
  targetRole,
  currentRole,
  industry,
  createdAt,
}: ReportExecutiveHeaderProps) {
  const readiness = getReadinessLabel(report.readinessScore);
  const topMatch = report.careerMatches[0];
  const highPriorityGaps = report.skillGaps.filter(
    (gap) => gap.priority === "high"
  ).length;

  return (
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

        <div className="lg:col-span-5 xl:col-span-4 min-w-0 rounded-2xl border border-border/80 bg-muted/25 p-5 sm:p-6 flex items-start gap-5">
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

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-border/60">
        <div className="rounded-xl bg-muted/30 px-4 py-3.5">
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

        <div className="rounded-xl bg-muted/30 px-4 py-3.5">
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

        <div className="rounded-xl bg-muted/30 px-4 py-3.5">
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

        <div className="rounded-xl bg-muted/30 px-4 py-3.5">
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
  );
}
