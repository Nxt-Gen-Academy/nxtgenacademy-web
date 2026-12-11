"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import { signOutAll, useAuthSession } from "@/lib/use-auth-session";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import AppSidebar, { DASHBOARD_NAV } from "./components/AppSidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session, isPending } = useAuthSession();
  const router = useRouter();
  const pathname = usePathname();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.push("/login");
    }
  }, [session, isPending, router]);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await signOutAll();
      router.push("/");
    } catch (error) {
      console.error("Error logging out:", error);
      setIsLoggingOut(false);
    }
  };

  if (isPending) {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="h-9 w-9 text-primary animate-spin" />
          <p className="text-sm font-medium text-muted-foreground">
            Loading your workspace...
          </p>
        </div>
      </div>
    );
  }

  if (!session?.user) {
    return null;
  }

  const user = session.user;
  const firstName = user.name ? user.name.split(" ")[0] : "Learner";
  const currentNav =
    DASHBOARD_NAV.find((item) => item.href === pathname) ?? DASHBOARD_NAV[1];
  const isChatPage = pathname === "/dashboard/chat";

  return (
    <TooltipProvider>
      <SidebarProvider>
        <AppSidebar
          user={user}
          isLoggingOut={isLoggingOut}
          onLogout={handleLogout}
        />

        <SidebarInset className="bg-background min-h-screen flex flex-col">
          {/* Unified Topbar with Integrated SidebarTrigger & Breadcrumb */}
          <header className="sticky top-0 z-20 h-14 bg-background/95 backdrop-blur-sm border-b border-border/60 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <SidebarTrigger className="-ml-1 h-8 w-8 rounded-lg border border-border/60 bg-card/70 text-muted-foreground hover:text-foreground hover:bg-muted/70 hover:border-border transition-colors cursor-pointer [&_svg]:size-4 [&_svg]:stroke-[1.6]" />
              <Separator orientation="vertical" className="h-4" />
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem className="hidden sm:inline-flex">
                    <BreadcrumbLink href="/dashboard">
                      AI Career Coach
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator className="hidden sm:inline-flex" />
                  <BreadcrumbItem>
                    <BreadcrumbPage className="font-medium text-foreground">
                      {currentNav.label}
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <span className="hidden md:inline text-xs text-muted-foreground">
                Welcome,{" "}
                <strong className="font-medium text-foreground">
                  {firstName}
                </strong>
              </span>
            </div>
          </header>

          {/* Unified Page Surface */}
          {isChatPage ? (
            <main className="flex-1 bg-background flex flex-col min-h-0 overflow-hidden">
              {children}
            </main>
          ) : (
            <main className="flex-1 bg-background px-5 py-7 sm:px-10 sm:py-10 lg:px-14 lg:py-12">
              <div className="max-w-7xl mx-auto">{children}</div>
            </main>
          )}
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
