"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DashboardOverview from "../components/DashboardOverview";
import type { AssessmentState } from "../data";

export default function DashboardOverviewPage() {
  const router = useRouter();
  const [savedAssessment, setSavedAssessment] =
    useState<AssessmentState | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("nxtgen_career_assessment_v1");
      if (saved) setSavedAssessment(JSON.parse(saved) as AssessmentState);
    } catch {}
  }, []);

  return (
    <DashboardOverview
      savedAssessment={savedAssessment}
      searchQuery=""
      onStartAssessment={() => router.push("/dashboard")}
    />
  );
}
