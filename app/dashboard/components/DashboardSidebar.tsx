"use client";

import Image from "next/image";
import Link from "next/link";
import {
  BarChart3,
  ChevronsUpDown,
  ClipboardCheck,
  Home,
  Layers,
  LogOut,
  MessageSquare,
  PanelLeft,
  Rocket,
  X,
} from "lucide-react";
import type { AuthUser } from "@/lib/use-auth-session";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import type { DashboardSectionId } from "../data";

const NAV_ITEMS: {
  id: DashboardSectionId;
  label: string;
  icon: typeof Home;
}[] = [
  { id: "dashboard", label: "Dashboard", icon: Home },
  { id: "assessment", label: "Career Assessment", icon: ClipboardCheck },
  { id: "reports", label: "My Career Reports", icon: BarChart3 },
  { id: "chat", label: "AI Career Chat", icon: MessageSquare },
  { id: "roadmaps", label: "Saved Roadmaps", icon: Layers },
];

interface DashboardSidebarProps {
  user: AuthUser;
  isLoggingOut: boolean;
  onLogout: () => void;
  activeSection: DashboardSectionId;
  onSelectSection: (section: DashboardSectionId) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export default function DashboardSidebar({
  user,
  isLoggingOut,
  onLogout,
  activeSection,
  onSelectSection,
  mobileOpen,
  onCloseMobile,
}: DashboardSidebarProps) {
  const initials = user.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "NX";

  const content = (
    <div className="flex flex-col justify-between h-full p-4 bg-muted/30">
      <div className="space-y-6">
        {/* Brand Header */}
        <div className="flex items-center justify-between px-1 pt-1">
          <Link href="/" className="flex items-center gap-2.5 group">
            <Image
              src="/logo.png"
              alt="NxtGen Academy"
              width={32}
              height={32}
              className="h-8 w-8 rounded-lg object-contain"
            />
            <div className="leading-tight">
              <span className="font-heading text-sm font-semibold tracking-tight text-foreground group-hover:text-primary transition-colors block">
                NxtGen
              </span>
              <span className="text-[11px] text-muted-foreground block">
                AI Career Coach
              </span>
            </div>
          </Link>

          <PanelLeft className="hidden lg:block h-4 w-4 text-muted-foreground" />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onCloseMobile}
            aria-label="Close navigation"
            className="lg:hidden h-8 w-8 text-muted-foreground"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1" aria-label="Dashboard navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <Button
                key={item.id}
                type="button"
                variant="ghost"
                onClick={() => {
                  onSelectSection(item.id);
                  onCloseMobile();
                }}
                className={cn(
                  "w-full justify-start gap-3 h-9 px-3 rounded-xl text-sm transition-all cursor-pointer",
                  isActive
                    ? "bg-card text-foreground font-semibold shadow-2xs border border-border/80 hover:bg-card"
                    : "text-muted-foreground font-normal hover:text-foreground hover:bg-muted/60"
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 shrink-0",
                    isActive ? "text-primary" : "text-muted-foreground"
                  )}
                />
                <span>{item.label}</span>
              </Button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-4">
        {/* Bottom Promo Card (minimal light style) */}
        <Card className="rounded-2xl border border-border bg-accent/50 shadow-2xs py-0">
          <CardContent className="p-4 space-y-2">
            <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
              <Rocket className="h-4 w-4" />
            </div>
            <h3 className="font-heading text-xs font-semibold leading-snug text-foreground">
              Move closer to your next career goal
            </h3>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              Get personalized guidance, skill plans, and career support with AI.
            </p>
          </CardContent>
        </Card>

        {/* User Account Switcher */}
        <div className="pt-3 border-t border-border/70">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  className="w-full justify-between px-2 py-2 h-auto rounded-xl hover:bg-card cursor-pointer"
                />
              }
            >
              <div className="flex items-center gap-2.5 min-w-0 text-left">
                <Avatar className="h-8 w-8 border border-border shrink-0">
                  {user.image && (
                    <AvatarImage
                      src={user.image}
                      alt={user.name || "User"}
                      referrerPolicy="no-referrer"
                    />
                  )}
                  <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-foreground truncate">
                    {user.name}
                  </p>
                  <p className="text-[11px] text-muted-foreground truncate">
                    {user.email}
                  </p>
                </div>
              </div>
              <ChevronsUpDown className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
            </DropdownMenuTrigger>

            <DropdownMenuContent
              align="start"
              side="top"
              className="w-56 rounded-xl"
            >
              <DropdownMenuLabel className="font-normal">
                <p className="text-xs font-semibold text-foreground truncate">
                  {user.name}
                </p>
                <p className="text-[11px] text-muted-foreground truncate">
                  {user.email}
                </p>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={onLogout}
                disabled={isLoggingOut}
                className="text-destructive focus:text-destructive cursor-pointer"
              >
                <LogOut className="h-4 w-4 mr-2" />
                <span>{isLoggingOut ? "Logging out..." : "Logout"}</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:flex w-60 shrink-0 border-r border-border flex-col bg-muted/30">
        {content}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 w-64 max-w-[85vw] bg-background border-r border-border h-full shadow-2xl">
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
