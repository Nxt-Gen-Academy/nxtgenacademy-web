"use client";

import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function MentorHeroActions() {
  const scrollToApply = () => {
    const el = document.getElementById("apply-form");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
      const input = document.getElementById("fullName");
      if (input) input.focus();
    }
  };

  const scrollToPerks = () => {
    const el = document.getElementById("perks");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-3.5 mb-10">
      <Button
        type="button"
        onClick={scrollToApply}
        className="group px-8 py-3.5 h-auto font-semibold text-sm bg-primary text-primary-foreground hover:bg-primary/90 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer active:scale-[0.98]"
      >
        <span>Apply as Mentor</span>
        <ArrowRight className="h-4 w-4 ml-1.5 transition-transform duration-200 group-hover:translate-x-1" />
      </Button>

      <Button
        type="button"
        variant="outline"
        onClick={scrollToPerks}
        className="border-border/90 hover:border-primary/50 bg-card hover:bg-muted text-foreground px-7 py-3.5 h-auto text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 cursor-pointer active:scale-[0.98]"
      >
        <span>Explore Perks</span>
      </Button>
    </div>
  );
}
