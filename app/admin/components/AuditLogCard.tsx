"use client";

import { History } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { AdminAuditRow } from "./types";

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

export default function AuditLogCard({ logs }: { logs: AdminAuditRow[] }) {
  return (
    <Card className="rounded-2xl border-border/80 shadow-sm">
      <CardHeader>
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <History className="h-4 w-4" />
          </div>
          <div>
            <CardTitle className="font-heading text-lg font-medium">
              Admin Audit Log
            </CardTitle>
            <CardDescription className="text-xs">
              Immutable trail of invitations and account status changes.
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {logs.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No audit events recorded yet.
          </p>
        ) : (
          <div className="divide-y divide-border/70">
            {logs.map((entry) => (
              <div
                key={entry.id}
                className="flex flex-col gap-1.5 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <Badge variant="outline" className="text-[11px]">
                    {formatActionLabel(entry.action)}
                  </Badge>
                  <span className="font-medium text-foreground">
                    {entry.targetEmail}
                  </span>
                  <span className="text-muted-foreground">
                    by {entry.actorEmail}
                  </span>
                </div>
                <span className="text-[11px] font-mono text-muted-foreground shrink-0">
                  {new Date(entry.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
