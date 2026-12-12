"use client";

import Link from "next/link";
import { ArrowRight, MessageSquare, Sparkles } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface OverviewHeroBannerProps {
  hasReport: boolean;
  summary?: string;
  firstName?: string;
  onStartAssessment: () => void;
}

export default function OverviewHeroBanner({
  hasReport,
  summary,
  firstName,
  onStartAssessment,
}: OverviewHeroBannerProps) {
  return (
    <section className="xl:col-span-8 relative overflow-hidden rounded-2xl bg-primary text-primary-foreground p-7 sm:p-8 flex flex-col justify-between min-h-[256px]">
      <div className="relative z-10 max-w-xl space-y-3.5 my-auto">
        <div className="inline-flex items-center gap-2 rounded-full bg-white/15 border border-white/20 px-3 py-1 text-[11px] font-medium text-white">
          <Sparkles className="h-3.5 w-3.5 text-[#7dd3fc]" />
          <span>NxtGen AI Career Coach</span>
        </div>

        <h1 className="font-heading text-2xl sm:text-[30px] font-medium tracking-tight text-white leading-[1.2]">
          Your Career. Your Potential.{" "}
          <span className="block sm:inline text-[#7dd3fc]">
            Your Next Move.
          </span>
        </h1>

        <p className="text-sm text-white/85 leading-relaxed max-w-lg">
          {hasReport && summary
            ? summary
            : `${firstName ? `${firstName}, discover` : "Discover"} your strengths, identify skill gaps, and build a personalized roadmap to become industry-ready.`}
        </p>

        <div className="pt-2 flex flex-wrap items-center gap-3">
          <Button
            type="button"
            onClick={onStartAssessment}
            className="bg-white text-primary hover:bg-white/90 font-medium gap-2 cursor-pointer"
          >
            {hasReport
              ? "Start / Retake Career Assessment"
              : "Start Career Assessment"}
            <ArrowRight className="h-4 w-4" />
          </Button>

          <Link
            href="/dashboard/chat"
            className={cn(
              buttonVariants({ variant: "ghost" }),
              "bg-white/12 border border-white/20 text-white hover:bg-white/20 hover:text-white gap-1.5"
            )}
          >
            <MessageSquare className="h-4 w-4 text-[#7dd3fc]" />
            Ask AI Coach
          </Link>
        </div>
      </div>
    </section>
  );
}
