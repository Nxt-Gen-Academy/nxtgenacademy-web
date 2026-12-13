"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Download,
  History,
  Search,
  Users,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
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

  const adminInitials = (adminName || adminEmail || "AD")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen w-full bg-background text-foreground flex">
      {/* Left Navigation Sidebar */}
      <aside className="hidden lg:flex w-60 shrink-0 flex-col justify-between border-r border-border/80 bg-gray-50 p-4">
        <div className="space-y-5">
          <div className="flex items-center justify-between px-1">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <Image
                src="/logo.png"
                alt="NxtGen Academy"
                width={32}
                height={32}
                className="h-8 w-auto object-contain rounded-lg"
              />
              <span className="font-heading text-sm font-semibold tracking-tight">
                NxtGen Admin
              </span>
            </Link>
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (activeTab !== "students") setActiveTab("students");
              }}
              placeholder="Search"
              className="h-8 rounded-lg border-border/80 bg-background pl-8 text-xs"
            />
          </div>

          <nav className="space-y-1">
            <button
              type="button"
              onClick={() => setActiveTab("students")}
              className={cn(
                "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer",
                activeTab === "students"
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
              )}
            >
              <Users className="h-4 w-4" />
              Students
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("audit")}
              className={cn(
                "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer",
                activeTab === "audit"
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
              )}
            >
              <History className="h-4 w-4" />
              Audit Log
            </button>
            <Link
              href="/dashboard"
              className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-muted-foreground hover:bg-muted/60 hover:text-foreground transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2.5 border-t border-border/80 pt-3 px-1">
          <Avatar className="h-8 w-8 border border-border">
            {adminAvatarUrl && (
              <AvatarImage src={adminAvatarUrl} alt={adminName} />
            )}
            <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
              {adminInitials}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-foreground">
              {adminName}
            </p>
            <p className="truncate text-[11px] text-muted-foreground">
              {adminEmail}
            </p>
          </div>
        </div>
      </aside>

      {/* Center Main Workspace */}
      <main className="flex-1 min-w-0 flex flex-col">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/70 px-6 py-5">
          <div>
            <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
              {activeTab === "students" ? "Students" : "Audit Log"}
            </h1>
            <p className="mt-0.5 text-xs text-muted-foreground lg:hidden">
              {adminEmail}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Mobile view switcher */}
            <div className="flex lg:hidden items-center gap-1 rounded-xl border border-border p-0.5">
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

            <Button
              asChild
              variant="outline"
              size="sm"
              className="lg:hidden h-9 text-xs"
            >
              <Link href="/dashboard">Dashboard</Link>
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
      </main>

      {/* Right Insights Rail */}
      <div className="hidden xl:block w-80 shrink-0 border-l border-border/80 bg-card/40 p-6">
        <AdminInsightsRail
          students={students}
          logs={logs}
          onViewAllLogs={() => setActiveTab("audit")}
        />
      </div>
    </div>
  );
}
