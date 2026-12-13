"use client";

import { useState } from "react";
import {
  Download,
  History,
  Home,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import WorkspaceShell from "@/app/components/WorkspaceShell";
import type { WorkspaceNavGroup } from "@/app/components/WorkspaceSidebar";
import { useAdminOverviewQuery } from "../hooks/useAdminQueries";
import AdminInsightsRail from "./AdminInsightsRail";
import AuditLogCard from "./AuditLogCard";
import InviteStudentDialog from "./InviteStudentDialog";
import StudentDataTable from "./StudentDataTable";
import type { AdminAuditRow, AdminStudentRow } from "./types";

function exportStudentsCsv(students: AdminStudentRow[]) {
  const header = ["Name", "Email", "Role", "Status", "Target Role", "Joined"];
  const rows = students.map((s) => [
    s.fullName,
    s.email,
    s.role,
    !s.active ? "Suspended" : s.emailConfirmed ? "Active" : "Invite Pending",
    s.targetRole ?? "",
    s.createdAt,
  ]);
  const csv = [header, ...rows]
    .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
    .join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "nxtgen-students.csv";
  a.click();
  URL.revokeObjectURL(url);
}

export default function AdminConsole({
  currentAdminId,
  adminName,
  adminEmail,
  adminAvatarUrl,
  students: initialStudents,
  logs: initialLogs,
}: {
  currentAdminId: string;
  adminName: string;
  adminEmail: string;
  adminAvatarUrl: string | null;
  students: AdminStudentRow[];
  logs: AdminAuditRow[];
}) {
  const [activeTab, setActiveTab] = useState<"students" | "audit">("students");
  const [searchQuery, setSearchQuery] = useState("");
  const { data } = useAdminOverviewQuery({
    students: initialStudents,
    logs: initialLogs,
  });
  const students = data.students;
  const logs = data.logs;

  const groups: WorkspaceNavGroup[] = [
    {
      id: "admin-management",
      label: "Admin Console",
      items: [
        {
          id: "students",
          label: "Students",
          icon: Users,
          onClick: () => setActiveTab("students"),
          isActive: activeTab === "students",
        },
        {
          id: "audit",
          label: "Audit Log",
          icon: History,
          onClick: () => setActiveTab("audit"),
          isActive: activeTab === "audit",
        },
      ],
    },
    {
      id: "admin-workspace",
      label: "Workspace",
      items: [
        {
          id: "career-dashboard",
          label: "Career Dashboard",
          icon: Home,
          href: "/dashboard/overview",
          isActive: false,
        },
      ],
    },
  ];

  const sidebarTopSlot = (
    <div className="relative">
      <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
      <Input
        value={searchQuery}
        onChange={(e) => {
          setSearchQuery(e.target.value);
          if (activeTab !== "students") setActiveTab("students");
        }}
        placeholder="Search students..."
        className="h-8 rounded-lg border-border/80 bg-background pl-8 text-xs"
      />
    </div>
  );

  const sidebarFooterBanner = (
    <div className="rounded-xl border border-border/80 bg-muted/35 p-3 space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
          <ShieldCheck className="h-3.5 w-3.5 text-primary shrink-0" />
          Access Control
        </span>
        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-background border border-border text-muted-foreground">
          Admin
        </span>
      </div>
      <p className="text-[11px] text-muted-foreground leading-relaxed">
        Manage invited learners, account status, and immutable audit logs.
      </p>
    </div>
  );

  return (
    <WorkspaceShell
      initialUser={{
        id: currentAdminId,
        name: adminName,
        email: adminEmail,
        image: adminAvatarUrl,
      }}
      groups={groups}
      breadcrumbRootLabel="Admin Console"
      breadcrumbRootHref="/admin-console"
      breadcrumbCurrentLabel={activeTab === "students" ? "Students" : "Audit Log"}
      sidebarTopSlot={sidebarTopSlot}
      sidebarFooterBanner={sidebarFooterBanner}
      fullBleedMain
    >
      <div className="flex-1 min-w-0 flex">
        {/* Center Main Workspace */}
        <div className="flex-1 min-w-0 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/70 px-6 py-5">
            <div>
              <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
                {activeTab === "students" ? "Students" : "Audit Log"}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Mobile tab switcher */}
              <div className="flex md:hidden items-center gap-1 rounded-xl border border-border p-0.5">
                <button
                  type="button"
                  onClick={() => setActiveTab("students")}
                  className={cn(
                    "rounded-lg px-2.5 py-1 text-xs font-medium cursor-pointer",
                    activeTab === "students"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground"
                  )}
                >
                  Students
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("audit")}
                  className={cn(
                    "rounded-lg px-2.5 py-1 text-xs font-medium cursor-pointer",
                    activeTab === "audit"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground"
                  )}
                >
                  Audit Log
                </button>
              </div>

              <InviteStudentDialog />

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => exportStudentsCsv(students)}
                className="h-9 text-xs cursor-pointer"
              >
                <Download className="h-3.5 w-3.5 mr-1.5" />
                Export
              </Button>
            </div>
          </div>

          <div className="flex-1 p-6">
            {activeTab === "students" ? (
              <StudentDataTable
                students={students}
                currentAdminId={currentAdminId}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
              />
            ) : (
              <AuditLogCard logs={logs} />
            )}

            {/* Insights stacked below on smaller viewports */}
            <div className="mt-8 xl:hidden border-t border-border/80 pt-6">
              <AdminInsightsRail
                students={students}
                logs={logs}
                onViewAllLogs={() => setActiveTab("audit")}
              />
            </div>
          </div>
        </div>

        {/* Right Insights Rail */}
        <div className="hidden xl:block w-80 shrink-0 border-l border-border/80 bg-card/40 p-6">
          <AdminInsightsRail
            students={students}
            logs={logs}
            onViewAllLogs={() => setActiveTab("audit")}
          />
        </div>
      </div>
    </WorkspaceShell>
  );
}
