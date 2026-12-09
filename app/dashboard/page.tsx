"use client";

import { useRouter } from "next/navigation";
import CareerAssessmentWizard from "./components/CareerAssessmentWizard";
import CoachSidebarCard from "./components/CoachSidebarCard";

export default function DashboardPage() {
  const router = useRouter();

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 lg:gap-10 items-start">
      <div className="xl:col-span-8">
        <CareerAssessmentWizard
          onComplete={({ reportId }) => {
            if (reportId) {
              router.push(`/dashboard/reports/${reportId}`);
            } else {
              router.push("/dashboard/reports");
            }
          }}
        />
      </div>
      <div className="xl:col-span-4 xl:sticky xl:top-20">
        <CoachSidebarCard />
      </div>
    </div>
  );
}
