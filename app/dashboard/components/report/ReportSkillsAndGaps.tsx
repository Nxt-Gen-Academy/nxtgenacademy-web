import { CheckCircle2, Compass, Sparkles } from "lucide-react";
import type { CareerReport } from "@/lib/ai/report-schema";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface ReportSkillsAndGapsProps {
  transferableSkills: CareerReport["transferableSkills"];
  skillGaps: CareerReport["skillGaps"];
}

export default function ReportSkillsAndGaps({
  transferableSkills,
  skillGaps,
}: ReportSkillsAndGapsProps) {
  return (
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
          {transferableSkills.map((item) => (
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
              <div className="rounded-lg bg-primary/[0.04] border border-primary/15 px-3 py-2 text-xs text-foreground/90">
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
              Targeted capabilities to build for interview &amp; role readiness
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {skillGaps.map((gap) => (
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
                <span className="font-medium text-foreground">Practice: </span>
                {gap.suggestedPractice}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
