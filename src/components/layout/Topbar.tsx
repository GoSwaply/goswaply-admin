"use client";

import { usePathname, useRouter } from "next/navigation";
import { LogOut, ShieldCheck, Menu, ChevronDown, PanelLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuthStore } from "@/stores/auth-store";
import { authApi } from "@/lib/api/auth-api";
import { useUiStore } from "@/stores/ui-store";
import { toast } from "sonner";
import { humanizeKey } from "@/lib/formatters";

interface TopbarProps {
  title?: string;
  onOpenMobileNav?: () => void;
}

function routeTitle(pathname: string) {
  return pathname
    .split("/")
    .filter(Boolean)
    .map((segment) =>
      /^[0-9a-f]{8}-[0-9a-f-]{20,}$/i.test(segment)
        ? "Customer"
        : humanizeKey(segment),
    )
    .join(" / ");
}

export function Topbar({ title, onOpenMobileNav }: TopbarProps) {
  const { user, clearAuth } = useAuthStore();
  const { toggleSidebar } = useUiStore();
  const router = useRouter();
  const pathname = usePathname();
  const currentTitle = title ?? (routeTitle(pathname) || "Dashboard");

  const handleLogout = async () => {
    await authApi.logout();
    clearAuth();
    toast.info("You have been logged out.");
    router.push("/login");
  };

  return (
    <header className="z-20 flex h-16 shrink-0 items-center justify-between border-b border-border/70 bg-card/95 px-3 backdrop-blur-xl sm:px-5 lg:px-7">
      <div className="flex min-w-0 items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9 shrink-0 lg:hidden"
          onClick={onOpenMobileNav}
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="hidden h-9 w-9 shrink-0 lg:inline-flex"
          onClick={toggleSidebar}
          aria-label="Collapse or expand sidebar"
        >
          <PanelLeft className="h-4 w-4" />
        </Button>
        <div className="min-w-0 border-l border-border/70 pl-3">
          <p className="truncate text-sm font-semibold tracking-tight text-foreground">
            {currentTitle}
          </p>
          <p className="hidden text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground sm:block">
            Swaply operations
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 rounded-full border border-emerald-600/15 bg-emerald-500/5 px-3 py-1.5 text-[11px] font-medium text-emerald-700 sm:flex dark:text-emerald-300">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>Secure session</span>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="h-10 gap-2 rounded-xl px-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary ring-1 ring-primary/15">
                {user?.email?.[0]?.toUpperCase() ?? "A"}
              </div>
              <div className="hidden sm:flex flex-col items-start">
                <span className="max-w-[160px] truncate text-xs font-medium">{user?.email}</span>
                <Badge
                  variant={user?.role === "SUPER_ADMIN" ? "default" : "secondary"}
                  className="h-4 px-1.5 text-[9px]"
                >
                  {user?.role === "SUPER_ADMIN" ? "Super Admin" : "Support"}
                </Badge>
              </div>
              <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64 rounded-xl p-2">
            <div className="px-2 py-2">
              <p className="truncate text-sm font-medium">{user?.email}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{user?.role}</p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive">
              <LogOut className="h-4 w-4 mr-2" />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
