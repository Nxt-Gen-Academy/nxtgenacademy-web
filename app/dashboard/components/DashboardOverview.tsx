"use client";

import { useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Mail,
  Plus,
  Search,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
  MENTORS_LIST,
  MODULE_TRACKER_ITEMS,
  WEEKLY_STUDY_DATA,
  type AssessmentState,
} from "../data";

interface DashboardOverviewProps {
  savedAssessment: AssessmentState | null;
  searchQuery: string;
  onStartAssessment: () => void;
}

export default function DashboardOverview({
  savedAssessment,
  searchQuery,
  onStartAssessment,
}: DashboardOverviewProps) {
  const [timeframe, setTimeframe] = useState("Weekdays");
  const [tableFilter, setTableFilter] = useState("All");
  const [localSearch, setLocalSearch] = useState("");

  const activeQuery = (localSearch || searchQuery).trim().toLowerCase();
  const filteredModules = MODULE_TRACKER_ITEMS.filter((item) => {
    const matchesSearch =
      !activeQuery ||
      item.name.toLowerCase().includes(activeQuery) ||
      item.track.toLowerCase().includes(activeQuery) ||
      item.mentor.toLowerCase().includes(activeQuery);
    const matchesStatus =
      tableFilter === "All" || item.status === tableFilter;
    return matchesSearch && matchesStatus;
  });

  const maxHours = 3.6;

  return (
    <div className="space-y-6">
      {/* ── Top 3 Compact KPI Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="rounded-2xl border border-border bg-accent/45 shadow-2xs py-0">
          <CardContent className="p-4 flex items-center gap-3.5">
            <div className="h-10 w-10 rounded-full bg-card border border-border flex items-center justify-center text-primary shrink-0">
              <BookOpen className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Live sessions attended</p>
              <p className="font-heading text-xl font-semibold text-foreground tracking-tight">
                6/7 <span className="text-xs font-normal text-muted-foreground">sessions</span>
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border border-border bg-card shadow-2xs py-0">
          <CardContent className="p-4 flex items-center gap-3.5">
            <div className="h-10 w-10 rounded-full bg-muted border border-border flex items-center justify-center text-primary shrink-0">
              <TrendingUp className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Career readiness score</p>
              <p className="font-heading text-xl font-semibold text-foreground tracking-tight">
                {savedAssessment ? "84/100" : "76/100"}{" "}
                <span className="text-xs font-normal text-muted-foreground">points</span>
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border border-border bg-card shadow-2xs py-0">
          <CardContent className="p-4 flex items-center gap-3.5">
            <div className="h-10 w-10 rounded-full bg-muted border border-border flex items-center justify-center text-primary shrink-0">
              <Sparkles className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Target career track</p>
              <p className="font-heading text-base sm:text-lg font-semibold text-primary truncate">
                {savedAssessment?.targetCareer || "AI Product Manager"}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ── Middle Row: Weekly Activity Chart + Mentors Card ── */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Weekly Learning Activity */}
        <Card className="xl:col-span-8 rounded-2xl border border-border bg-card shadow-2xs py-0">
          <CardHeader className="px-6 pt-5 pb-2 flex flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <CardTitle className="font-heading text-base font-medium text-foreground">
                Learning activity
              </CardTitle>
              <Select value={timeframe} onValueChange={(v) => v && setTimeframe(v)}>
                <SelectTrigger className="h-8 w-auto min-w-[105px] rounded-lg border-border text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="Weekdays">This week</SelectItem>
                  <SelectItem value="LastWeek">Last week</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="text-right">
              <span className="font-heading text-xl font-semibold text-foreground">
                2.1
              </span>{" "}
              <span className="text-xs text-muted-foreground">hrs (avg)</span>
            </div>
          </CardHeader>

          <CardContent className="px-6 pb-6 pt-4">
            <div className="relative h-56 flex items-end justify-between gap-2 sm:gap-4 pt-6 border-b border-border/60">
              {/* Goal dashed reference line */}
              <div className="absolute inset-x-0 top-10 border-t border-dashed border-primary/35 pointer-events-none flex items-center">
                <span className="-translate-y-1/2 bg-primary text-primary-foreground text-[10px] font-semibold px-2 py-0.5 rounded-full">
                  goal 3.0 hrs
                </span>
              </div>

              {WEEKLY_STUDY_DATA.map((item) => {
                const heightPct = Math.round((item.hours / maxHours) * 100);
                return (
                  <div
                    key={item.day}
                    className="flex-1 flex flex-col items-center gap-2 h-full justify-end"
                  >
                    <span
                      className={cn(
                        "text-[10px] font-medium px-2 py-0.5 rounded-full border whitespace-nowrap",
                        item.peak
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-background text-muted-foreground border-border"
                      )}
                    >
                      {item.label}
                    </span>
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={cn(
                        "w-full max-w-[44px] rounded-t-xl transition-all",
                        item.peak
                          ? "bg-primary/85"
                          : "bg-muted hover:bg-primary/25"
                      )}
                    />
                  </div>
                );
              })}
            </div>

            <div className="mt-2.5 flex items-center justify-between gap-2 sm:gap-4">
              {WEEKLY_STUDY_DATA.map((item) => (
                <div
                  key={item.day}
                  className={cn(
                    "flex-1 text-center text-xs",
                    item.peak
                      ? "font-semibold text-foreground"
                      : "text-muted-foreground"
                  )}
                >
                  {item.day}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Mentors Card */}
        <Card className="xl:col-span-4 rounded-2xl border border-border bg-card shadow-2xs py-0">
          <CardHeader className="px-5 pt-5 pb-3 flex flex-row items-center justify-between">
            <CardTitle className="font-heading text-base font-medium text-foreground">
              Your mentors
            </CardTitle>
            <button
              type="button"
              onClick={() => toast.info("All 4 cohort mentors are assigned.")}
              className="text-xs text-muted-foreground hover:text-primary cursor-pointer"
            >
              See all
            </button>
          </CardHeader>

          <CardContent className="px-5 pb-5 space-y-3.5">
            {MENTORS_LIST.map((mentor) => (
              <div
                key={mentor.name}
                className="flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Avatar className="h-9 w-9 border border-border shrink-0">
                    <AvatarImage src={mentor.avatar} alt={mentor.name} />
                    <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                      {mentor.name[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-medium text-foreground truncate">
                      {mentor.name}
                    </p>
                    <p className="text-[11px] text-muted-foreground truncate">
                      {mentor.role}
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() =>
                    toast.success(`Message request opened for ${mentor.name}`)
                  }
                  aria-label={`Message ${mentor.name}`}
                  className="h-8 w-8 rounded-lg text-muted-foreground hover:text-primary shrink-0 cursor-pointer"
                >
                  <Mail className="h-4 w-4" />
                </Button>
              </div>
            ))}

            <Button
              type="button"
              variant="outline"
              onClick={onStartAssessment}
              className="w-full mt-2 rounded-xl h-9 text-xs font-medium cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5 mr-1.5" />
              Update Career Assessment
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* ── Bottom Row: Course & Milestone Tracker ── */}
      <Card className="rounded-2xl border border-border bg-card shadow-2xs py-0">
        <CardHeader className="px-6 py-4 border-b border-border/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <CardTitle className="font-heading text-base font-medium text-foreground">
              Learning tracker
            </CardTitle>
            <Badge
              variant="secondary"
              className="rounded-full text-[11px] font-medium"
            >
              {filteredModules.length} active
            </Badge>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative w-44 sm:w-52">
              <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                type="search"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Search..."
                className="h-8 pl-8 text-xs rounded-lg bg-muted/40 border-border/80"
              />
            </div>

            <Select
              value={tableFilter}
              onValueChange={(v) => v && setTableFilter(v)}
            >
              <SelectTrigger className="h-8 w-auto min-w-[105px] rounded-lg border-border text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                <SelectItem value="All">All status</SelectItem>
                <SelectItem value="In Progress">In Progress</SelectItem>
                <SelectItem value="Completed">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>

        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-border/60 text-muted-foreground text-xs">
                <th className="py-3 px-6 font-medium">Module</th>
                <th className="py-3 px-4 font-medium">Progress</th>
                <th className="py-3 px-4 font-medium">Start date</th>
                <th className="py-3 px-4 font-medium">Mentor</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-6 font-medium text-right">Duration</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {filteredModules.map((mod) => (
                <tr
                  key={mod.name}
                  className="hover:bg-muted/30 transition-colors"
                >
                  <td className="py-3.5 px-6">
                    <div className="font-medium text-foreground">
                      {mod.name}
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      {mod.track}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 min-w-[130px]">
                    <div className="flex items-center gap-2.5">
                      <Progress value={mod.progress} className="h-1.5 w-20" />
                      <span className="text-xs font-medium text-foreground">
                        {mod.progress}%
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-muted-foreground whitespace-nowrap">
                    {mod.startDate}
                  </td>
                  <td className="py-3.5 px-4 text-foreground whitespace-nowrap">
                    {mod.mentor}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <Badge
                      variant="outline"
                      className={cn(
                        "rounded-full text-[11px] font-medium gap-1",
                        mod.status === "Completed"
                          ? "border-primary/30 bg-accent text-primary"
                          : "border-border bg-muted/50 text-foreground"
                      )}
                    >
                      {mod.status === "Completed" ? (
                        <CheckCircle2 className="h-3 w-3" />
                      ) : (
                        <Clock className="h-3 w-3" />
                      )}
                      <span>{mod.status}</span>
                    </Badge>
                  </td>
                  <td className="py-3.5 px-6 text-right text-muted-foreground whitespace-nowrap">
                    {mod.duration}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
