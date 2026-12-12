"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Search, ShieldCheck, UserCheck, UserX } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { AdminStudentRow } from "./types";

export default function StudentDirectoryCard({
  students,
  currentAdminId,
}: {
  students: AdminStudentRow[];
  currentAdminId: string;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (row) =>
        row.fullName.toLowerCase().includes(q) ||
        row.email.toLowerCase().includes(q)
    );
  }, [students, query]);

  const handleToggleStatus = async (row: AdminStudentRow) => {
    setUpdatingId(row.userId);
    try {
      const nextActive = !row.active;
      const res = await fetch("/api/admin/students/status", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: row.userId, active: nextActive }),
      });

      const payload = (await res.json().catch(() => ({}))) as {
        error?: string;
      };

      if (!res.ok) {
        toast.error(payload.error || "Could not update student status.");
        return;
      }

      toast.success(
        nextActive
          ? `${row.fullName || row.email} reactivated.`
          : `${row.fullName || row.email} suspended.`
      );
      router.refresh();
    } catch {
      toast.error("Network error while updating student status.");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <Card className="rounded-2xl border-border/80 shadow-sm">
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="font-heading text-lg font-medium">
            Student Directory
          </CardTitle>
          <CardDescription className="text-xs">
            Manage invited learners, activation state, and account access.
          </CardDescription>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by name or email..."
            className="h-9 rounded-xl border-border bg-background pl-9 text-xs"
          />
        </div>
      </CardHeader>

      <CardContent>
        {filtered.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No matching accounts found.
          </p>
        ) : (
          <div className="divide-y divide-border/70">
            {filtered.map((row) => {
              const isSelf = row.userId === currentAdminId;
              const isAdmin = row.role === "admin";
              const isUpdating = updatingId === row.userId;

              return (
                <div
                  key={row.userId}
                  className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="truncate font-medium text-sm text-foreground">
                        {row.fullName || "Unnamed Learner"}
                      </span>
                      <Badge
                        variant={isAdmin ? "default" : "secondary"}
                        className="text-[11px] capitalize"
                      >
                        {isAdmin && <ShieldCheck className="h-3 w-3 mr-1" />}
                        {row.role}
                      </Badge>
                      <Badge
                        variant={row.active ? "outline" : "destructive"}
                        className={
                          row.active
                            ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-[11px]"
                            : "text-[11px]"
                        }
                      >
                        {row.active ? "Active" : "Suspended"}
                      </Badge>
                      {!row.emailConfirmed && (
                        <Badge variant="outline" className="text-[11px]">
                          Invite Pending
                        </Badge>
                      )}
                    </div>
                    <p className="truncate text-xs text-muted-foreground">
                      {row.email || row.userId}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {!isAdmin && !isSelf && (
                      <Button
                        type="button"
                        variant={row.active ? "outline" : "default"}
                        size="sm"
                        disabled={isUpdating}
                        onClick={() => handleToggleStatus(row)}
                        className="h-8 rounded-lg text-xs cursor-pointer"
                      >
                        {isUpdating ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                        ) : row.active ? (
                          <UserX className="h-3.5 w-3.5 mr-1.5" />
                        ) : (
                          <UserCheck className="h-3.5 w-3.5 mr-1.5" />
                        )}
                        {row.active ? "Suspend" : "Reactivate"}
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
