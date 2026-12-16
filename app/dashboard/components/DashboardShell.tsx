"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Rocket, ShieldCheck } from "lucide-react";

import type { AppRole } from "@/lib/auth-constants";
import type { AuthUser } from "@/lib/use-auth-session";
import WorkspaceShell from "@/app/components/WorkspaceShell";
import type { WorkspaceNavGroup } from "@/app/components/WorkspaceSidebar";
import { DASHBOARD_NAV } from "./nav";

interface DashboardShellProps {
  initialUser: AuthUser;
  userRole: AppRole;
  children: React.ReactNode;
}

export default function DashboardShell({
  initialUser,
  userRole,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const activePath = mounted ? pathname : "";
  const currentNav =
    DASHBOARD_NAV.find((item) => item.href === activePath) ?? DASHBOARD_NAV[1];
  const isChatPage = pathname === "/dashboard/chat";

  const groups: WorkspaceNavGroup[] = [
    {
      id: "dashboard-top",
      items: DASHBOARD_NAV.slice(0, 2).map((item) => ({
        id: item.href,
        label: item.label,
        icon: item.icon,
        href: item.href,
        isActive: activePath === item.href,
      })),
    },
    {
      id: "dashboard-coach",
      label: "Career Coach",
      items: DASHBOARD_NAV.slice(2).map((item) => ({
        id: item.href,
        label: item.label,
        icon: item.icon,
        href: item.href,
        isActive: activePath === item.href,
      })),
    },
    ...(userRole === "admin"
      ? [
          {
            id: "dashboard-admin",
            label: "Administration",
            items: [
              {
                id: "/admin-console",
                label: "Admin Console",
                icon: ShieldCheck,
                href: "/admin-console",
                isActive: false,
              },
            ],
          },
        ]
      : []),
  ];

  const footerBanner = (
    <div className="rounded-xl border border-border/80 bg-muted/35 p-3 space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
          <Rocket className="h-3.5 w-3.5 text-primary shrink-0" />
          Career Goal
        </span>
        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-background border border-border text-muted-foreground">
          AI Coach
        </span>
      </div>
      <p className="text-[11px] text-muted-foreground leading-relaxed">
        Move closer to your next career goal with personalized skill plans.
      </p>
    </div>
  );

  return (
    <WorkspaceShell
      initialUser={initialUser}
      groups={groups}
      breadcrumbRootLabel="AI Career Coach"
      breadcrumbRootHref="/dashboard/overview"
      breadcrumbCurrentLabel={currentNav.label}
      sidebarFooterBanner={footerBanner}
      fullBleedMain={isChatPage}
    >
      {children}
    </WorkspaceShell>
  );
}
