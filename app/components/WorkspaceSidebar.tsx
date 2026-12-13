"use client";

import Image from "next/image";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ChevronsUpDown, LogOut } from "lucide-react";

import type { AuthUser } from "@/lib/use-auth-session";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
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
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

export interface WorkspaceNavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  href?: string;
  onClick?: () => void;
  isActive: boolean;
}

export interface WorkspaceNavGroup {
  id: string;
  label?: string;
  items: WorkspaceNavItem[];
}

interface WorkspaceSidebarProps {
  user: AuthUser;
  groups: WorkspaceNavGroup[];
  isLoggingOut: boolean;
  onLogout: () => void;
  topSlot?: React.ReactNode;
  footerBanner?: React.ReactNode;
}

export default function WorkspaceSidebar({
  user,
  groups,
  isLoggingOut,
  onLogout,
  topSlot,
  footerBanner,
}: WorkspaceSidebarProps) {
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
      {/* Shared Brand Header */}
      <SidebarHeader className="px-3.5 pt-4 pb-2">
        <Link
          href="/"
          className="flex items-center gap-2.5 h-9 px-2 rounded-lg hover:bg-muted/70 text-foreground transition-colors group-data-[collapsible=icon]:w-8 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
        >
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
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-2.5 py-2">
        {topSlot && (
          <div className="px-1 pb-1 group-data-[collapsible=icon]:hidden">
            {topSlot}
          </div>
        )}

        {groups.map((group, index) => (
          <SidebarGroup
            key={group.id}
            className={cn("p-1", index > 0 && "mt-2")}
          >
            {group.label && (
              <SidebarGroupLabel className="px-2.5 text-[10.5px] font-medium uppercase tracking-wider text-muted-foreground/75">
                {group.label}
              </SidebarGroupLabel>
            )}
            <SidebarGroupContent>
              <SidebarMenu className="gap-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const buttonClassName = cn(
                    "h-9 rounded-lg px-2.5 text-[13.5px] transition-colors cursor-pointer",
                    item.isActive
                      ? "bg-background text-foreground font-medium shadow-2xs border border-border/70 hover:bg-background"
                      : "text-muted-foreground hover:text-foreground hover:bg-background/60"
                  );

                  return (
                    <SidebarMenuItem key={item.id}>
                      {item.href ? (
                        <SidebarMenuButton
                          isActive={item.isActive}
                          tooltip={item.label}
                          render={<Link href={item.href} />}
                          className={buttonClassName}
                        >
                          <Icon
                            className={cn(
                              "h-4 w-4 shrink-0 stroke-[1.6]",
                              item.isActive
                                ? "text-primary"
                                : "text-muted-foreground"
                            )}
                          />
                          <span>{item.label}</span>
                        </SidebarMenuButton>
                      ) : (
                        <SidebarMenuButton
                          isActive={item.isActive}
                          tooltip={item.label}
                          onClick={item.onClick}
                          className={buttonClassName}
                        >
                          <Icon
                            className={cn(
                              "h-4 w-4 shrink-0 stroke-[1.6]",
                              item.isActive
                                ? "text-primary"
                                : "text-muted-foreground"
                            )}
                          />
                          <span>{item.label}</span>
                        </SidebarMenuButton>
                      )}
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      {/* Shared Footer */}
      <SidebarFooter className="p-3 space-y-2.5">
        {footerBanner && (
          <div className="group-data-[collapsible=icon]:hidden">
            {footerBanner}
          </div>
        )}

        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <SidebarMenuButton
                    size="lg"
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
                sideOffset={8}
                className="w-56 rounded-xl"
              >
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="font-normal">
                    <p className="text-xs font-semibold text-foreground truncate">
                      {user.name}
                    </p>
                    <p className="text-[11px] text-muted-foreground truncate">
                      {user.email}
                    </p>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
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
