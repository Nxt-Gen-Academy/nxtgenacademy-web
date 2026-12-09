"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Plus } from "lucide-react";
import type { CareerReport } from "@/lib/ai/report-schema";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import CareerReportView from "../../components/CareerReportView";

interface ReportDetailResponse {
  report?: {
    id: string;
    reportData: CareerReport;
    createdAt: string;
    assessment?: {
      targetRole: string;
      currentRole?: string;
      industry?: string;
    };
  };
  error?: string;
}

export default function CareerReportDetailPage() {
  const params = useParams<{ id: string }>();
  const [data, setData] = useState<ReportDetailResponse["report"] | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!params?.id) return;
    fetch(`/api/career-reports/${params.id}`)
      .then(async (res) => {
        const json = (await res.json()) as ReportDetailResponse;
        if (!res.ok || !json.report) {
          throw new Error(json.error || "Report not found");
        }
        setData(json.report);
      })
      .catch((err: unknown) => {
        setError(
          err instanceof Error ? err.message : "Failed to load report"
        );
      })
      .finally(() => setLoading(false));
  }, [params?.id]);

  return (
    <div className="w-full px-1 sm:px-3 lg:px-6 py-2 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-border/70">
        <Link
          href="/dashboard/reports"
          className={cn(
            buttonVariants({ variant: "ghost", size: "sm" }),
            "-ml-2 text-muted-foreground hover:text-foreground"
          )}
        >
          <ArrowLeft className="h-4 w-4 mr-1.5" />
          All Career Reports
        </Link>

        <Link
          href="/dashboard"
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "rounded-xl gap-1.5"
          )}
        >
          <Plus className="h-3.5 w-3.5" />
          New Assessment
        </Link>
      </div>

      {loading ? (
        <div className="space-y-6">
          <Skeleton className="h-52 w-full rounded-2xl" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Skeleton className="h-40 rounded-2xl" />
            <Skeleton className="h-40 rounded-2xl" />
          </div>
        </div>
      ) : error || !data ? (
        <div className="rounded-2xl border border-border bg-card p-10 text-center space-y-3">
          <p className="text-sm text-destructive">
            {error || "Career report not found."}
          </p>
          <Link
            href="/dashboard"
            className={cn(buttonVariants(), "rounded-xl")}
          >
            Take New Assessment
          </Link>
        </div>
      ) : (
        <CareerReportView
          report={data.reportData}
          targetRole={data.assessment?.targetRole}
          currentRole={data.assessment?.currentRole}
          industry={data.assessment?.industry}
          createdAt={data.createdAt}
        />
      )}
    </div>
  );
}
