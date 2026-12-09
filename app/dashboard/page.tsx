"use client";

import { useRouter } from "next/navigation";
import CareerAssessmentWizard from "./components/CareerAssessmentWizard";
import CoachSidebarCard from "./components/CoachSidebarCard";

export default function DashboardPage() {
  const router = useRouter();

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-10 lg:gap-12 items-start">
      <div className="xl:col-span-8">
        <CareerAssessmentWizard
          onComplete={() => {
            router.push("/dashboard/reports");
          }}
        />
      </div>
      <div className="xl:col-span-4 xl:sticky xl:top-20">
        <CoachSidebarCard />
      </div>
    </div>
  );
}
