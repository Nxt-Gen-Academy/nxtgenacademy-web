"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Shield } from "lucide-react";

import { Button } from "@/components/ui/button";
import InviteStudentCard from "./InviteStudentCard";
import StudentDirectoryCard from "./StudentDirectoryCard";
import AuditLogCard from "./AuditLogCard";
import type { AdminAuditRow, AdminStudentRow } from "./types";

export default function AdminConsole({
  currentAdminId,
  adminEmail,
  students,
  logs,
}: {
  currentAdminId: string;
  adminEmail: string;
  students: AdminStudentRow[];
  logs: AdminAuditRow[];
}) {
  return (
    <div className="min-h-screen w-full bg-background text-foreground">
      <header className="border-b border-border/80 bg-card/60 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <Image
                src="/logo.png"
                alt="NxtGen Academy"
                width={32}
                height={32}
                className="h-8 w-auto object-contain rounded-lg"
              />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-heading text-lg font-semibold tracking-tight">
                  Admin Console
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium text-primary">
                  <Shield className="h-3 w-3" />
                  Admin
                </span>
              </div>
              <p className="text-xs text-muted-foreground">{adminEmail}</p>
            </div>
          </div>

          <Button
            asChild
            variant="outline"
            size="sm"
            className="rounded-xl text-xs"
          >
            <Link href="/dashboard">
              <ArrowLeft className="h-3.5 w-3.5 mr-1.5" />
              Back to Dashboard
            </Link>
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <InviteStudentCard />
        <StudentDirectoryCard
          students={students}
          currentAdminId={currentAdminId}
        />
        <AuditLogCard logs={logs} />
      </main>
    </div>
  );
}
