"use client";

import { BrainCircuit, CheckCircle2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const COACH_BENEFITS = [
  "Career fit recommendations",
  "Skill gap analysis",
  "A personalized learning roadmap",
  "Project and portfolio ideas",
  "Clear next steps",
];

export default function CoachSidebarCard() {
  return (
    <Card className="rounded-3xl border-0 bg-primary text-primary-foreground shadow-md py-0 h-full">
      <CardContent className="p-6 flex flex-col justify-between h-full space-y-6">
        <div className="space-y-4">
          {/* Header Icon & Title */}
          <div className="flex flex-col items-center text-center pt-2 space-y-2.5">
            <div className="h-14 w-14 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center text-[#38bdf8]">
              <BrainCircuit className="h-8 w-8" />
            </div>
            <div>
              <h2 className="font-heading text-lg font-semibold text-white">
                Your AI Career Coach
              </h2>
              <p className="text-xs text-primary-foreground/80 mt-0.5">
                Personalized • Insightful • Actionable
              </p>
            </div>
          </div>

          {/* Inner Coach Message Card */}
          <Card className="rounded-2xl border-0 bg-card text-card-foreground shadow-sm py-0">
            <CardContent className="p-4 space-y-2">
              <p className="text-sm font-semibold text-foreground">
                Hi! I&apos;m your NxtGen AI Career Coach.
              </p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                I&apos;ll help you turn your experience, skills, and interests
                into clear career options, a skill gap analysis, and a
                personalized learning roadmap.
              </p>
            </CardContent>
          </Card>

          {/* Benefits Checklist */}
          <div className="space-y-3 pt-1">
            <p className="text-sm font-semibold text-white">
              You&apos;ll get:
            </p>
            <ul className="space-y-2.5">
              {COACH_BENEFITS.map((benefit) => (
                <li
                  key={benefit}
                  className="flex items-center gap-2.5 text-xs sm:text-sm text-primary-foreground/95"
                >
                  <CheckCircle2 className="h-4 w-4 text-[#38bdf8] shrink-0" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
