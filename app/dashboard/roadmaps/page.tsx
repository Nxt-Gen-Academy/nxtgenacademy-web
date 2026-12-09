"use client";

import Link from "next/link";
import { Layers } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import CoachSidebarCard from "../components/CoachSidebarCard";

export default function SavedRoadmapsPage() {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-10 lg:gap-12 items-start">
      <div className="xl:col-span-8 space-y-8">
        <div className="flex items-center gap-4 pb-7 border-b border-border/70">
          <div className="h-10 w-10 rounded-xl bg-accent text-primary flex items-center justify-center shrink-0">
            <Layers className="h-5 w-5" />
          </div>
          <div className="space-y-2">
            <h1 className="font-heading text-2xl font-medium text-foreground">
              Saved Roadmaps
            </h1>
            <p className="text-sm text-muted-foreground">
              Your saved learning milestones and portfolio project plans
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-dashed border-border p-12 text-center space-y-4">
          <p className="text-sm text-muted-foreground">
            No roadmaps saved yet. Generate your first personalized roadmap
            from the Career Assessment wizard.
          </p>
          <Link href="/dashboard" className={`${buttonVariants()} rounded-xl`}>
            Create Roadmap
          </Link>
        </div>
      </div>

      <div className="xl:col-span-4 xl:sticky xl:top-20">
        <CoachSidebarCard />
      </div>
    </div>
  );
}
