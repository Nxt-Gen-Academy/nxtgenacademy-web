import { AlertTriangle, Target, TrendingUp } from "lucide-react";
import type { CareerReport } from "@/lib/ai/report-schema";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

export default function ReportCareerMatches({
  careerMatches,
}: {
  careerMatches: CareerReport["careerMatches"];
}) {
  return (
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
        {careerMatches.map((match, idx) => (
          <div
            key={match.role}
            className={cn(
              "rounded-2xl border bg-card p-6 space-y-4 transition-colors",
              idx === 0
                ? "border-primary/35"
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
  );
}
