"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BarChart3 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import CoachSidebarCard from "../components/CoachSidebarCard";
import type { AssessmentState } from "../data";

export default function CareerReportsPage() {
  const [savedAssessment, setSavedAssessment] =
    useState<AssessmentState | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("nxtgen_career_assessment_v1");
      if (saved) setSavedAssessment(JSON.parse(saved) as AssessmentState);
    } catch {}
  }, []);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 lg:gap-10 items-start">
      <div className="xl:col-span-8 space-y-6">
        <div className="flex items-center gap-3 pb-5 border-b border-border/70">
          <div className="h-10 w-10 rounded-xl bg-accent text-primary flex items-center justify-center shrink-0">
            <BarChart3 className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-heading text-2xl font-medium text-foreground">
              My Career Reports
            </h1>
            <p className="text-sm text-muted-foreground">
              Personalized skill gap analysis and role fit recommendations
            </p>
          </div>
        </div>

        {savedAssessment ? (
          <div className="space-y-5">
            <div className="rounded-2xl border border-border bg-muted/25 p-6 space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h2 className="font-heading text-lg font-semibold text-foreground">
                  Target Role: {savedAssessment.targetCareer}
                </h2>
                <Badge className="rounded-full bg-primary text-primary-foreground">
                  Recommended Path
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Based on your background in{" "}
                <strong className="text-foreground">
                  {savedAssessment.currentRole}
                </strong>{" "}
                ({savedAssessment.industry}) and{" "}
                <strong className="text-foreground">
                  {savedAssessment.education}
                </strong>
                , committing{" "}
                <strong className="text-foreground">
                  {savedAssessment.learningHours}
                </strong>{" "}
                positions you well for a transition{" "}
                <strong className="text-foreground">
                  {savedAssessment.timeline.toLowerCase()}
                </strong>
                .
              </p>
              <div className="pt-2 flex flex-wrap gap-1.5">
                {savedAssessment.skills.map((skill) => (
                  <Badge
                    key={skill}
                    variant="secondary"
                    className="rounded-lg"
                  >
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>

            <Link
              href="/dashboard"
              className={`${buttonVariants({ variant: "outline" })} rounded-xl`}
            >
              Update Career Assessment
            </Link>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border p-8 text-center space-y-3">
            <p className="text-sm text-muted-foreground">
              Complete your Career Assessment to unlock your personalized career
              report.
            </p>
            <Link href="/dashboard" className={`${buttonVariants()} rounded-xl`}>
              Start Career Assessment
            </Link>
          </div>
        )}
      </div>

      <div className="xl:col-span-4 xl:sticky xl:top-20">
        <CoachSidebarCard />
      </div>
    </div>
  );
}
