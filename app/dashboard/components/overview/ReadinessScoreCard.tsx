"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import ReadinessRing from "./ReadinessRing";

function getReadinessCopy(score: number) {
  if (score >= 80) {
    return {
      badge: "Transition Ready",
      badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    };
  }
  if (score >= 60) {
    return {
      badge: "Strong Foundation",
      badgeClass: "bg-primary/10 text-primary border-primary/20",
    };
  }
  return {
    badge: "Building Momentum",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
  };
}

interface ReadinessScoreCardProps {
  hasReport: boolean;
  createdAt?: string;
  readinessScore: number;
  scoreExplanation?: string;
  onStartAssessment: () => void;
}

export default function ReadinessScoreCard({
  hasReport,
  createdAt,
  readinessScore,
  scoreExplanation,
  onStartAssessment,
}: ReadinessScoreCardProps) {
  const readinessMeta = getReadinessCopy(readinessScore);

  return (
    <section className="xl:col-span-4 rounded-2xl border border-border/80 bg-card p-6 sm:p-7 flex flex-col justify-between gap-5">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <h2 className="font-heading text-base font-medium text-foreground">
            Career Readiness Score
          </h2>
          <p className="text-xs text-muted-foreground">
            {hasReport && createdAt
              ? `Latest report • ${new Date(createdAt).toLocaleDateString(
                  "en-IN",
                  {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  }
                )}`
              : "No assessment completed yet"}
          </p>
        </div>

        {hasReport && (
          <Badge
            variant="outline"
            className={cn(
              "rounded-full text-[11px] font-medium shrink-0",
              readinessMeta.badgeClass
            )}
          >
            {readinessMeta.badge}
          </Badge>
        )}
      </div>

      {hasReport ? (
        <>
          <div className="flex items-center gap-5 min-w-0">
            <ReadinessRing score={readinessScore} />
            <p className="min-w-0 flex-1 text-xs text-muted-foreground leading-relaxed line-clamp-4">
              {scoreExplanation}
            </p>
          </div>

          <Link
            href="/dashboard/reports"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "w-full justify-center gap-1.5"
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
            className="w-full gap-1.5 cursor-pointer"
          >
            Complete Assessment
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </section>
  );
}
