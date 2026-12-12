"use client";

import type { AdminAuditRow, AdminStudentRow } from "./types";

function formatActionLabel(action: string): string {
  switch (action) {
    case "student_invited":
      return "Invited";
    case "student_suspended":
      return "Suspended";
    case "student_reactivated":
      return "Reactivated";
    default:
      return action;
  }
}

export default function AdminInsightsRail({
  students,
  logs,
  onViewAllLogs,
}: {
  students: AdminStudentRow[];
  logs: AdminAuditRow[];
  onViewAllLogs: () => void;
}) {
  const total = students.length;
  const activeConfirmed = students.filter(
    (s) => s.active && s.emailConfirmed
  ).length;
  const pendingInvites = students.filter(
    (s) => s.active && !s.emailConfirmed
  ).length;
  const suspended = students.filter((s) => !s.active).length;

  const activePct = total > 0 ? Math.round((activeConfirmed / total) * 100) : 0;
  const pendingPct = total > 0 ? Math.round((pendingInvites / total) * 100) : 0;
  const suspendedPct =
    total > 0 ? Math.max(0, 100 - activePct - pendingPct) : 0;

  // Semi-circle SVG arc calculation
  const radius = 54;
  const circumference = Math.PI * radius;
  const dashOffset = circumference - (activePct / 100) * circumference;

  return (
    <aside className="space-y-6">
      {/* Semi-circular Activation Gauge */}
      <div>
        <p className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
          Onboarding Progress
        </p>
        <div className="mt-3 flex flex-col items-center">
          <div className="relative flex items-center justify-center">
            <svg width="144" height="84" viewBox="0 0 144 84">
              <path
                d="M 18 72 A 54 54 0 0 1 126 72"
                fill="none"
                stroke="currentColor"
                strokeWidth="10"
                strokeLinecap="round"
                className="text-muted/60"
              />
              <path
                d="M 18 72 A 54 54 0 0 1 126 72"
                fill="none"
                stroke="currentColor"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="text-primary transition-all duration-500"
              />
            </svg>
            <div className="absolute bottom-1 text-center">
              <p className="font-heading text-2xl font-semibold tracking-tight">
                {activePct}%
              </p>
              <p className="text-[11px] text-muted-foreground">
                {total} total accounts
              </p>
            </div>
          </div>

          <div className="mt-4 grid w-full grid-cols-2 gap-3 text-center">
            <div className="rounded-xl border border-border/70 bg-card p-2.5">
              <p className="text-sm font-semibold text-foreground">
                {activeConfirmed}
              </p>
              <p className="text-[11px] text-muted-foreground">Active users</p>
            </div>
            <div className="rounded-xl border border-border/70 bg-card p-2.5">
              <p className="text-sm font-semibold text-foreground">
                {pendingInvites}
              </p>
              <p className="text-[11px] text-muted-foreground">
                Pending invites
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Status Breakdown Bar */}
      <div className="border-t border-border/70 pt-5">
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
            Access Status
          </p>
          <span className="text-[11px] text-muted-foreground">Live</span>
        </div>

        <div className="mt-3 flex h-2 w-full overflow-hidden rounded-full bg-muted">
          {activePct > 0 && (
            <div
              className="bg-emerald-500 transition-all"
              style={{ width: `${activePct}%` }}
            />
          )}
          {pendingPct > 0 && (
            <div
              className="bg-amber-500 transition-all"
              style={{ width: `${pendingPct}%` }}
            />
          )}
          {suspendedPct > 0 && (
            <div
              className="bg-destructive transition-all"
              style={{ width: `${suspendedPct}%` }}
            />
          )}
        </div>

        <div className="mt-3 space-y-1.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-muted-foreground">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Active
            </span>
            <span className="font-medium tabular-nums">{activePct}%</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-muted-foreground">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              Invite Pending
            </span>
            <span className="font-medium tabular-nums">{pendingPct}%</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-muted-foreground">
              <span className="h-2 w-2 rounded-full bg-destructive" />
              Suspended
            </span>
            <span className="font-medium tabular-nums">{suspendedPct}%</span>
          </div>
        </div>
      </div>

      {/* Overview 2x2 Grid */}
      <div className="border-t border-border/70 pt-5">
        <p className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
          Overview
        </p>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <div>
            <p className="font-heading text-lg font-semibold tabular-nums">
              {students.filter((s) => s.role === "student").length}
            </p>
            <p className="text-[11px] text-muted-foreground">Students</p>
          </div>
          <div>
            <p className="font-heading text-lg font-semibold tabular-nums">
              {students.filter((s) => s.role === "admin").length}
            </p>
            <p className="text-[11px] text-muted-foreground">Admins</p>
          </div>
          <div>
            <p className="font-heading text-lg font-semibold tabular-nums">
              {suspended}
            </p>
            <p className="text-[11px] text-muted-foreground">Suspended</p>
          </div>
          <div>
            <p className="font-heading text-lg font-semibold tabular-nums">
              {logs.length}
            </p>
            <p className="text-[11px] text-muted-foreground">Audit events</p>
          </div>
        </div>
      </div>

      {/* Recent Audit Activity */}
      <div className="border-t border-border/70 pt-5">
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
            Recent Activity
          </p>
          <button
            type="button"
            onClick={onViewAllLogs}
            className="text-[11px] font-medium text-primary hover:underline cursor-pointer"
          >
            View all
          </button>
        </div>
        <div className="mt-3 space-y-2.5">
          {logs.slice(0, 4).map((entry) => (
            <div
              key={entry.id}
              className="flex items-center justify-between gap-2 text-xs"
            >
              <span className="truncate text-foreground font-medium">
                {entry.targetEmail}
              </span>
              <span className="shrink-0 text-[11px] text-muted-foreground">
                {formatActionLabel(entry.action)}
              </span>
            </div>
          ))}
          {logs.length === 0 && (
            <p className="text-xs text-muted-foreground">No recent activity.</p>
          )}
        </div>
      </div>
    </aside>
  );
}
