"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Users, ArrowLeftRight, RefreshCw, Bitcoin, Gift, ScanFace,
  ShieldAlert, ShieldCheck, Briefcase, ScrollText, Settings2, DollarSign, Tag,
  Flag, MonitorOff, Megaphone, Bell, Activity, Webhook, Terminal, Lock, Plane,
  ChevronDown, ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { usePermissions } from "@/hooks/use-permissions";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useState } from "react";

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  superAdminOnly?: boolean;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

const NAV_SECTIONS: NavSection[] = [
  {
    title: "Command center",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: <LayoutDashboard className="h-4 w-4" /> },
    ],
  },
  {
    title: "Customers & activity",
    items: [
      { label: "Users", href: "/users", icon: <Users className="h-4 w-4" /> },
      { label: "Transactions", href: "/transactions", icon: <ArrowLeftRight className="h-4 w-4" /> },
      { label: "VAS Reconciliation", href: "/transactions/reconciliation", icon: <RefreshCw className="h-4 w-4" /> },
    ],
  },
  {
    title: "Products & orders",
    items: [
      { label: "Crypto Exchange", href: "/exchange/crypto", icon: <Bitcoin className="h-4 w-4" /> },
      { label: "Gift Card Requests", href: "/exchange/gift-cards", icon: <Gift className="h-4 w-4" /> },
      { label: "Gift Card Orders & Payouts", href: "/exchange/gift-card-orders", icon: <Gift className="h-4 w-4" />, superAdminOnly: true },
    ],
  },
  {
    title: "Risk & compliance",
    items: [
      { label: "KYC Queue", href: "/kyc", icon: <ScanFace className="h-4 w-4" /> },
      { label: "Fraud Rules", href: "/compliance/fraud-rules", icon: <ShieldAlert className="h-4 w-4" /> },
      { label: "Gift Card Fraud", href: "/compliance/gift-card-risk", icon: <ShieldCheck className="h-4 w-4" /> },
      { label: "Cases", href: "/compliance/cases", icon: <Briefcase className="h-4 w-4" /> },
      { label: "Audit Log", href: "/compliance/audit-log", icon: <ScrollText className="h-4 w-4" /> },
    ],
  },
  {
    title: "Business controls",
    items: [
      { label: "Margins", href: "/config/margins", icon: <Settings2 className="h-4 w-4" />, superAdminOnly: true },
      { label: "Gift Card Rates", href: "/config/gift-cards", icon: <Gift className="h-4 w-4" /> },
      { label: "Referral Rewards", href: "/config/referrals", icon: <Users className="h-4 w-4" />, superAdminOnly: true },
      { label: "Fee Rules", href: "/config/fee-rules", icon: <DollarSign className="h-4 w-4" />, superAdminOnly: true },
      { label: "Biller Pricing", href: "/config/biller-pricing", icon: <Tag className="h-4 w-4" />, superAdminOnly: true },
      { label: "Feature Flags", href: "/config/feature-flags", icon: <Flag className="h-4 w-4" />, superAdminOnly: true },
      { label: "Flights", href: "/config/flights", icon: <Plane className="h-4 w-4" />, superAdminOnly: true },
      { label: "App Prompt", href: "/config/sell-prompt", icon: <Megaphone className="h-4 w-4" />, superAdminOnly: true },
    ],
  },
  {
    title: "Platform & integrations",
    items: [
      { label: "Gateway Health", href: "/integrations/health", icon: <Activity className="h-4 w-4" /> },
      { label: "Webhooks", href: "/integrations/webhooks", icon: <Webhook className="h-4 w-4" /> },
      { label: "Maintenance", href: "/system/maintenance", icon: <MonitorOff className="h-4 w-4" />, superAdminOnly: true },
      { label: "Banners", href: "/system/banners", icon: <Megaphone className="h-4 w-4" />, superAdminOnly: true },
      { label: "Notifications", href: "/system/notifications", icon: <Bell className="h-4 w-4" />, superAdminOnly: true },
    ],
  },
  {
    title: "Developer tools",
    items: [
      { label: "Server Logs", href: "/logs", icon: <Terminal className="h-4 w-4" />, superAdminOnly: true },
    ],
  },
];

interface SidebarProps {
  collapsed?: boolean;
  onNavigate?: () => void;
}

export function Sidebar({ collapsed, onNavigate }: SidebarProps) {
  const pathname = usePathname();
  const { isSuperAdmin } = usePermissions();
  const [collapsedSections, setCollapsedSections] = useState<Set<string>>(new Set());
  const activeHref = NAV_SECTIONS.flatMap((section) => section.items)
    .filter(
      (item) =>
        pathname === item.href || pathname.startsWith(`${item.href}/`),
    )
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  const toggleSection = (title: string) => {
    setCollapsedSections((prev) => {
      const next = new Set(prev);
      if (next.has(title)) next.delete(title);
      else next.add(title);
      return next;
    });
  };

  return (
    <aside className="flex h-full flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground">
      {/* Logo */}
      <div className="flex h-16 shrink-0 items-center border-b border-sidebar-border px-4">
        {!collapsed ? (
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-400 to-blue-600 shadow-lg shadow-blue-950/30">
              <ArrowLeftRight className="h-4 w-4 text-white" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold tracking-tight text-sidebar-accent-foreground">
                Swaply Admin
              </p>
              <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.16em] text-sidebar-foreground/60">
                Operations console
              </p>
            </div>
          </div>
        ) : (
          <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-400 to-blue-600">
            <ArrowLeftRight className="h-4 w-4 text-white" />
          </div>
        )}
      </div>

      <ScrollArea className="flex-1">
        <nav className="space-y-2 px-2 py-4" aria-label="Admin navigation">
          {NAV_SECTIONS.map((section) => {
            const sectionCollapsed = collapsedSections.has(section.title);
            return (
              <div key={section.title}>
                {!collapsed && (
                  <button
                    onClick={() => toggleSection(section.title)}
                    aria-expanded={!sectionCollapsed}
                    className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-sidebar-foreground/55 transition-colors hover:text-sidebar-foreground"
                  >
                    {section.title}
                    {sectionCollapsed ? (
                      <ChevronRight className="h-3 w-3" />
                    ) : (
                      <ChevronDown className="h-3 w-3" />
                    )}
                  </button>
                )}

                {!sectionCollapsed && (
                  <div className="space-y-1">
                    {section.items.map((item) => {
                      const isActive = activeHref === item.href;
                      const isRestricted = item.superAdminOnly && !isSuperAdmin;

                      const linkClasses = cn(
                        "group relative flex items-center gap-3 rounded-lg px-2.5 py-2.5 text-[13px] transition-all duration-150",
                        isActive
                          ? "bg-sidebar-accent text-sidebar-accent-foreground font-semibold shadow-sm ring-1 ring-white/10 before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:rounded-full before:bg-sidebar-primary"
                          : "text-sidebar-foreground/80 hover:bg-sidebar-accent/70 hover:text-sidebar-accent-foreground",
                        isRestricted && "opacity-60"
                      );

                      if (collapsed) {
                        return (
                          <Tooltip key={item.href} delayDuration={200}>
                            <TooltipTrigger asChild>
                              <Link
                                href={item.href}
                                onClick={onNavigate}
                                aria-current={isActive ? "page" : undefined}
                                className={cn(linkClasses, "justify-center")}
                              >
                                {item.icon}
                              </Link>
                            </TooltipTrigger>
                            <TooltipContent side="right">
                              {item.label}
                              {isRestricted && " (Super Admin only)"}
                            </TooltipContent>
                          </Tooltip>
                        );
                      }

                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={onNavigate}
                          aria-current={isActive ? "page" : undefined}
                          className={linkClasses}
                        >
                          <span className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-md transition-colors", isActive ? "bg-sidebar-primary/15 text-sidebar-primary" : "text-sidebar-foreground/70 group-hover:text-sidebar-accent-foreground")}>
                            {item.icon}
                          </span>
                          <span className="flex-1">{item.label}</span>
                          {isRestricted && (
                            <Lock className="h-3 w-3 opacity-50 shrink-0" />
                          )}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </ScrollArea>
    </aside>
  );
}
