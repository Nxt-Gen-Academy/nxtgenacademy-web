"use client";

import { Bell, MapPin, Menu, Search, Sparkles } from "lucide-react";
import { toast } from "sonner";
import type { AuthUser } from "@/lib/use-auth-session";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface DashboardHeaderProps {
  user: AuthUser;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  onStartAssessment: () => void;
  onToggleMobileNav: () => void;
}

export default function DashboardHeader({
  user,
  searchQuery,
  onSearchChange,
  onStartAssessment,
  onToggleMobileNav,
}: DashboardHeaderProps) {
  const firstName = user.name ? user.name.split(" ")[0] : "Learner";

  return (
    <header className="w-full bg-background border-b border-border/70 px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4 shrink-0">
      <div className="flex items-center gap-3 sm:gap-6 min-w-0 flex-1">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onToggleMobileNav}
          aria-label="Toggle dashboard navigation"
          className="lg:hidden h-9 w-9 text-foreground shrink-0"
        >
          <Menu className="h-5 w-5" />
        </Button>

        <h1 className="font-heading text-lg sm:text-xl font-medium tracking-tight text-foreground truncate">
          Welcome, {firstName}!
        </h1>

        <div className="relative hidden md:block w-full max-w-xs">
          <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search courses, modules..."
            className="h-9 pl-9 pr-3 rounded-xl border-border/80 bg-muted/40 text-sm"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => toast.info("No unread notifications.")}
          className="h-9 px-2.5 rounded-xl text-muted-foreground hover:text-foreground gap-1.5 cursor-pointer"
        >
          <Bell className="h-4 w-4" />
          <span className="text-xs font-medium hidden sm:inline">2</span>
        </Button>

        <div className="hidden sm:flex items-center gap-1.5 text-xs font-medium text-muted-foreground px-2.5 py-1.5 rounded-xl bg-muted/50 border border-border/60">
          <MapPin className="h-3.5 w-3.5 text-primary" />
          <span>India Cohort</span>
        </div>

        <Button
          type="button"
          onClick={onStartAssessment}
          className="h-9 px-4 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 text-xs sm:text-sm font-medium shadow-xs cursor-pointer gap-1.5"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>Career Assessment</span>
        </Button>
      </div>
    </header>
  );
}
