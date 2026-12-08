"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  ChevronsUpDown,
  ClipboardCheck,
  Home,
  Layers,
  LogOut,
  MessageSquare,
  Rocket,
} from "lucide-react";

import type { AuthUser } from "@/lib/use-auth-session";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

export const DASHBOARD_NAV = [
  { href: "/dashboard/overview", label: "Dashboard", icon: Home },
  { href: "/dashboard", label: "Career Assessment", icon: ClipboardCheck },
  { href: "/dashboard/reports", label: "My Career Reports", icon: BarChart3 },
  { href: "/dashboard/chat", label: "AI Career Chat", icon: MessageSquare },
  { href: "/dashboard/roadmaps", label: "Saved Roadmaps", icon: Layers },
] as const;

const TOP_ITEMS = DASHBOARD_NAV.slice(0, 2);
const COACH_ITEMS = DASHBOARD_NAV.slice(2);

interface AppSidebarProps {
  user: AuthUser;
  isLoggingOut: boolean;
  onLogout: () => void;
}

export default function AppSidebar({
  user,
  isLoggingOut,
  onLogout,
}: AppSidebarProps) {
  const pathname = usePathname();

  const initials = user.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "NX";

  return (
    <Sidebar
      collapsible="icon"
      className="border-r border-border [&_[data-slot=sidebar-inner]]:bg-muted/45"
    >
      {/* Top Brand Header (Fulcrum / Fintrack minimal style) */}
      <SidebarHeader className="px-3.5 pt-4 pb-2">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                className="w-full h-9 px-2 justify-between rounded-lg hover:bg-muted/70 text-foreground cursor-pointer group-data-[collapsible=icon]:w-8 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
              />
            }
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Image
                src="/logo.png"
                alt="NxtGen Academy"
                width={24}
                height={24}
                className="h-6 w-6 rounded-md object-contain shrink-0"
              />
              <span className="font-heading text-[15px] font-semibold tracking-tight truncate group-data-[collapsible=icon]:hidden">
                NxtGen
              </span>
            </div>
            <ChevronsUpDown className="h-3.5 w-3.5 text-muted-foreground shrink-0 group-data-[collapsible=icon]:hidden" />
          </DropdownMenuTrigger>

          <DropdownMenuContent align="start" className="w-56 rounded-xl">
            <DropdownMenuLabel className="text-xs text-muted-foreground font-normal">
              NxtGen AI Career Coach
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="cursor-pointer">
              <Link href="/" className="w-full">
                Back to Website
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem className="cursor-pointer">
              <Link href="/dashboard" className="w-full">
                Career Assessment
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={onLogout}
              disabled={isLoggingOut}
              className="text-destructive focus:text-destructive cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5 mr-2" />
              <span>{isLoggingOut ? "Logging out..." : "Log out"}</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarHeader>

      <SidebarContent className="px-2.5 py-2">
        {/* Top Items */}
        <SidebarGroup className="p-1">
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {TOP_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      isActive={isActive}
                      tooltip={item.label}
                      render={<Link href={item.href} />}
                      className={cn(
                        "h-9 rounded-lg px-2.5 text-[13.5px] transition-colors",
                        isActive
                          ? "bg-background text-foreground font-medium shadow-2xs border border-border/70 hover:bg-background"
                          : "text-muted-foreground hover:text-foreground hover:bg-background/60"
                      )}
                    >
                      <Icon
                        className={cn(
                          "h-4 w-4 shrink-0 stroke-[1.6]",
                          isActive ? "text-primary" : "text-muted-foreground"
                        )}
                      />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                    {item.href === "/dashboard" && (
                      <SidebarMenuBadge className="bg-primary/10 text-primary text-[10px] font-semibold h-5 px-1.5 rounded-md">
                        1/3
                      </SidebarMenuBadge>
                    )}
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Grouped Section with Uppercase Label */}
        <SidebarGroup className="p-1 mt-2">
          <SidebarGroupLabel className="px-2.5 text-[10.5px] font-medium uppercase tracking-wider text-muted-foreground/75">
            Career Coach
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {COACH_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      isActive={isActive}
                      tooltip={item.label}
                      render={<Link href={item.href} />}
                      className={cn(
                        "h-9 rounded-lg px-2.5 text-[13.5px] transition-colors",
                        isActive
                          ? "bg-background text-foreground font-medium shadow-2xs border border-border/70 hover:bg-background"
                          : "text-muted-foreground hover:text-foreground hover:bg-background/60"
                      )}
                    >
                      <Icon
                        className={cn(
                          "h-4 w-4 shrink-0 stroke-[1.6]",
                          isActive ? "text-primary" : "text-muted-foreground"
                        )}
                      />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-3 space-y-2.5">
        {/* Subtle Goal Banner */}
        <div className="group-data-[collapsible=icon]:hidden rounded-xl border border-border/80 bg-muted/35 p-3 space-y-1.5">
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

        {/* Framed User Card (matching reference bottom card) */}
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <SidebarMenuButton
                    size="lg"
                    tooltip={user.name || "Account"}
                    className="h-auto rounded-xl border border-border/80 bg-card p-2 hover:bg-muted/50 shadow-2xs cursor-pointer group-data-[collapsible=icon]:border-0 group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:shadow-none"
                  />
                }
              >
                <Avatar className="h-8 w-8 rounded-lg border border-border shrink-0">
                  {user.image && (
                    <AvatarImage
                      src={user.image}
                      alt={user.name || "User"}
                      referrerPolicy="no-referrer"
                    />
                  )}
                  <AvatarFallback className="rounded-lg bg-primary/10 text-primary text-xs font-semibold">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-xs leading-tight">
                  <span className="truncate font-medium text-foreground">
                    {user.name}
                  </span>
                  <span className="truncate text-[11px] text-muted-foreground">
                    {user.email}
                  </span>
                </div>
                <ChevronsUpDown className="ml-auto h-3.5 w-3.5 text-muted-foreground" />
              </DropdownMenuTrigger>

              <DropdownMenuContent
                side="top"
                align="start"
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
                  <span>{isLoggingOut ? "Logging out..." : "Log out"}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
