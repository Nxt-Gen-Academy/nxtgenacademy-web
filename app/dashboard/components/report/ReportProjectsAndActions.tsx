import { FolderGit2, Lightbulb } from "lucide-react";
import type { CareerReport } from "@/lib/ai/report-schema";
import { Badge } from "@/components/ui/badge";

interface ReportProjectsAndActionsProps {
  projectIdeas: CareerReport["projectIdeas"];
  nextActions: CareerReport["nextActions"];
  assumptions: CareerReport["assumptions"];
  disclaimer: string;
}

export default function ReportProjectsAndActions({
  projectIdeas,
  nextActions,
  assumptions,
  disclaimer,
}: ReportProjectsAndActionsProps) {
  return (
    <>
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
          {projectIdeas.map((project, idx) => (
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
                    className="rounded-md text-[11px] font-normal"
                  >
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-primary/20 bg-primary/[0.03] p-7 sm:p-8 space-y-5">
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
          {nextActions.map((action, idx) => (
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

        {assumptions.length > 0 && (
          <div className="pt-2 space-y-1 text-[11px] text-muted-foreground">
            <span className="font-medium text-foreground/80">Assumptions: </span>
            {assumptions.join(" • ")}
          </div>
        )}

        <p className="pt-3 border-t border-border/60 text-[11px] text-muted-foreground leading-relaxed">
          {disclaimer}
        </p>
      </section>
    </>
  );
}
