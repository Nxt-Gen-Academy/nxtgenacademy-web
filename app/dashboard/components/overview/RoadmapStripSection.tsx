import { GitBranch } from "lucide-react";
import type { CareerReport } from "@/lib/ai/report-schema";

interface RoadmapStripSectionProps {
  phases: CareerReport["roadmap"];
  targetRole?: string;
  createdAt?: string;
  preferredHours?: number;
}

export default function RoadmapStripSection({
  phases,
  targetRole,
  createdAt,
  preferredHours,
}: RoadmapStripSectionProps) {
  return (
    <section className="rounded-2xl border border-border/80 bg-card p-6 sm:p-7 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="h-9 w-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
            <GitBranch className="h-4 w-4" />
          </div>
          <div className="space-y-1.5">
            <h2 className="font-heading text-lg font-medium text-foreground">
              Your Career Roadmap
            </h2>
            <p className="text-xs text-muted-foreground">
              {preferredHours
                ? `Phased execution plan tailored to ${preferredHours} hrs/week`
                : "A personalized phased plan to move towards your target role."}
            </p>
          </div>
        </div>

        {targetRole && createdAt && (
          <div className="text-xs text-muted-foreground sm:text-right shrink-0">
            Target:{" "}
            <strong className="font-medium text-foreground">
              {targetRole}
            </strong>
            <span className="mx-1.5">•</span>
            Updated{" "}
            {new Date(createdAt).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}
          </div>
        )}
      </div>

      {phases.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {phases.map((phase, idx) => (
            <div
              key={phase.phase}
              className="rounded-xl border border-border/75 bg-muted/70 p-5 space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="h-7 w-7 rounded-full bg-primary text-primary-foreground text-xs font-semibold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-primary truncate">
                    {phase.timeframe}
                  </span>
                </div>

                <h3 className="font-heading text-sm font-medium text-foreground leading-snug">
                  {phase.phase}
                </h3>

                <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3">
                  {phase.objectives[0] || phase.deliverables[0]}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-border p-8 text-center">
          <p className="text-xs text-muted-foreground">
            Your phased career roadmap will appear here after your first
            assessment.
          </p>
        </div>
      )}
    </section>
  );
}
