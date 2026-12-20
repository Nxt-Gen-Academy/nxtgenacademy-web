"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  Clock,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import type { CareerReport } from "@/lib/ai/report-schema";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import CareerReportView from "../components/CareerReportView";

interface SavedReportItem {
  id: string;
  readinessScore: number;
  summary: string;
  reportData: CareerReport;
  createdAt: string;
  assessment: {
    targetRole: string;
    currentRole: string;
    industry: string;
  };
}

function ReportsLoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border/80 bg-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row justify-between gap-6">
          <div className="space-y-3 flex-1">
            <Skeleton className="h-5 w-32 rounded-full" />
            <Skeleton className="h-8 w-72" />
            <Skeleton className="h-4 w-full max-w-xl" />
            <Skeleton className="h-4 w-4/5 max-w-lg" />
          </div>
          <Skeleton className="h-28 w-full lg:w-72 rounded-2xl" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <Skeleton className="h-18 rounded-xl" />
          <Skeleton className="h-18 rounded-xl" />
          <Skeleton className="h-18 rounded-xl" />
          <Skeleton className="h-18 rounded-xl" />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Skeleton className="h-40 rounded-2xl" />
        <Skeleton className="h-40 rounded-2xl" />
      </div>
    </div>
  );
}

export default function CareerReportsPage() {
  const [reports, setReports] = useState<SavedReportItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    fetch("/api/career-reports")
      .then((res) => (res.ok ? res.json() : { reports: [] }))
      .then((data: { reports?: SavedReportItem[] }) => {
        const list = data.reports ?? [];
        setReports(list);
        if (list.length > 0) {
          setSelectedId(list[0].id);
        }
      })
      .catch(() => setReports([]))
      .finally(() => setLoading(false));
  }, []);

  const activeReport =
    reports.find((item) => item.id === selectedId) ?? reports[0];

  const handleDeleteAssessment = async () => {
    if (!activeReport) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/career-reports/${activeReport.id}`, {
        method: "DELETE",
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(json.error || "Failed to delete career assessment.");
      }

      const remaining = reports.filter((item) => item.id !== activeReport.id);
      setReports(remaining);
      setSelectedId(remaining[0]?.id ?? null);
      setDeleteDialogOpen(false);
      toast.success("Career assessment deleted.");
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Unable to delete career assessment."
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="w-full px-1 sm:px-3 lg:px-6 py-2 space-y-10">
      {/* Unified Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-8 border-b border-border/70">
        <div className="space-y-2">
          <h1 className="font-heading text-2xl sm:text-3xl font-medium tracking-tight text-foreground">
            My Career Reports
          </h1>
          <p className="text-sm text-muted-foreground">
            AI-generated readiness scores, skill gap analysis, and personalized
            transition roadmaps.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {activeReport && (
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteDialogOpen(true)}
              className="gap-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive hover:border-destructive/40 transition-colors cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
              Delete Assessment
            </Button>
          )}
          <Link
            href="/dashboard"
            className={cn(buttonVariants(), "gap-1.5")}
          >
            <Plus className="h-4 w-4" />
            New Assessment
          </Link>
        </div>
      </div>

      {loading ? (
        <ReportsLoadingSkeleton />
      ) : activeReport ? (
        <div className="space-y-8">
          {/* Saved Reports Switcher */}
          {reports.length > 1 && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  Saved Reports ({reports.length})
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {reports.map((item) => {
                  const isActive = item.id === activeReport.id;
                  return (
                    <Button
                      key={item.id}
                      type="button"
                      variant="outline"
                      onClick={() => setSelectedId(item.id)}
                      className={cn(
                        "h-auto inline-flex items-center gap-2.5 border px-3.5 py-2 text-left transition-all cursor-pointer",
                        isActive
                          ? "border-primary bg-primary/[0.06] text-foreground"
                          : "border-border/80 bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
                      )}
                    >
                      <div className="text-xs">
                        <span className="font-medium text-foreground">
                          {item.assessment?.targetRole || "Career Report"}
                        </span>
                        <span className="text-muted-foreground ml-1.5">
                          •{" "}
                          {new Date(item.createdAt).toLocaleDateString(
                            "en-IN",
                            {
                              day: "numeric",
                              month: "short",
                            }
                          )}
                        </span>
                      </div>
                      <Badge
                        variant={isActive ? "default" : "secondary"}
                        className="rounded-full text-[11px] px-2 py-0"
                      >
                        {item.readinessScore}/100
                      </Badge>
                    </Button>
                  );
                })}
              </div>
            </div>
          )}

          <CareerReportView
            reportId={activeReport.id}
            report={activeReport.reportData}
            targetRole={activeReport.assessment?.targetRole}
            currentRole={activeReport.assessment?.currentRole}
            industry={activeReport.assessment?.industry}
            createdAt={activeReport.createdAt}
          />
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-card/50 p-10 sm:p-14 text-center space-y-4">
          <div className="h-12 w-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto">
            <BarChart3 className="h-6 w-6" />
          </div>
          <div className="space-y-2.5 max-w-md mx-auto">
            <h2 className="font-heading text-lg font-medium text-foreground">
              No career reports yet
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Complete your Career Assessment to receive a personalized
              readiness score, skill gap breakdown, and phased transition
              roadmap.
            </p>
          </div>
          <Link
            href="/dashboard"
            className={cn(buttonVariants(), "gap-1.5")}
          >
            <Sparkles className="h-4 w-4" />
            Start Career Assessment
          </Link>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onOpenChange={(open) => {
          if (!isDeleting) setDeleteDialogOpen(open);
        }}
      >
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-heading font-medium">
              Delete Career Assessment?
            </DialogTitle>
            <DialogDescription className="text-sm leading-relaxed">
              This will permanently delete your{" "}
              <span className="font-medium text-foreground">
                {activeReport?.assessment?.targetRole || "Career Assessment"}
              </span>{" "}
              submission and its generated career report. This action cannot be
              undone.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={isDeleting}
              onClick={() => setDeleteDialogOpen(false)}
              className="cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isDeleting}
              onClick={handleDeleteAssessment}
              className="gap-1.5 cursor-pointer"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4" />
                  Delete Assessment
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
