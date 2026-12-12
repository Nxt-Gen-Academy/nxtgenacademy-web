import { ArrowRight, CheckCircle2, Layers } from "lucide-react";
import type { CareerReport } from "@/lib/ai/report-schema";
import { Badge } from "@/components/ui/badge";

export default function ReportRoadmapTimeline({
  roadmap,
}: {
  roadmap: CareerReport["roadmap"];
}) {
  return (
    <section className="space-y-6">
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

      <div className="relative space-y-6 before:absolute before:left-[17px] before:top-4 before:bottom-4 before:w-px before:bg-border">
        {roadmap.map((phase, idx) => (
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
                  <div className="font-medium text-xs uppercase tracking-wider text-muted-foreground">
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
                  <div className="font-medium text-xs uppercase tracking-wider text-muted-foreground">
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
  );
}
