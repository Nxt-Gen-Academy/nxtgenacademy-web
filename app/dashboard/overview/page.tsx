"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthSession } from "@/lib/use-auth-session";
import DashboardOverview, {
  type DashboardReportSummary,
} from "../components/DashboardOverview";

export default function DashboardOverviewPage() {
  const router = useRouter();
  const { data: session } = useAuthSession();
  const [latestReport, setLatestReport] =
    useState<DashboardReportSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/career-reports")
      .then((res) => (res.ok ? res.json() : { reports: [] }))
      .then((data: { reports?: DashboardReportSummary[] }) => {
        setLatestReport(data.reports?.[0] ?? null);
      })
      .catch(() => setLatestReport(null))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardOverview
      latestReport={latestReport}
      loading={loading}
      userName={session?.user?.name}
      onStartAssessment={() => router.push("/dashboard")}
    />
  );
}
