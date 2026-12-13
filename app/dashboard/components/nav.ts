import {
  BarChart3,
  ClipboardCheck,
  Home,
  Layers,
  MessageSquare,
} from "lucide-react";

export const DASHBOARD_NAV = [
  { href: "/dashboard/overview", label: "Dashboard", icon: Home },
  { href: "/dashboard", label: "Career Assessment", icon: ClipboardCheck },
  { href: "/dashboard/reports", label: "My Career Reports", icon: BarChart3 },
  { href: "/dashboard/chat", label: "AI Career Chat", icon: MessageSquare },
  { href: "/dashboard/roadmaps", label: "Saved Roadmaps", icon: Layers },
] as const;
