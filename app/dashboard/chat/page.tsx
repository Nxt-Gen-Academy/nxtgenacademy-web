"use client";

import Link from "next/link";
import { MessageSquare } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import CoachSidebarCard from "../components/CoachSidebarCard";

export default function CareerChatPage() {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-10 lg:gap-12 items-start">
      <div className="xl:col-span-8 space-y-8">
        <div className="flex items-center gap-4 pb-7 border-b border-border/70">
          <div className="h-10 w-10 rounded-xl bg-accent text-primary flex items-center justify-center shrink-0">
            <MessageSquare className="h-5 w-5" />
          </div>
          <div className="space-y-2">
            <h1 className="font-heading text-2xl font-medium text-foreground">
              AI Career Chat
            </h1>
            <p className="text-sm text-muted-foreground">
              Ask questions about career transitions, salaries, and cohorts
            </p>
          </div>
        </div>

        <p className="text-sm text-muted-foreground leading-relaxed">
          Complete the 3-step Career Assessment first so your NxtGen AI Career
          Coach has full context on your skills, industry, and target career.
        </p>

        <Link
          href="/dashboard"
          className={`${buttonVariants({ variant: "outline" })} rounded-xl`}
        >
          Go to Career Assessment
        </Link>
      </div>

      <div className="xl:col-span-4 xl:sticky xl:top-20">
        <CoachSidebarCard />
      </div>
    </div>
  );
}
