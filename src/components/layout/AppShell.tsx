"use client";

import { useUiStore } from "@/stores/ui-store";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { PRIVACY_FOOTER } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { useIdleTimeout } from "@/hooks/use-idle-timeout";
import { useAuthStore } from "@/stores/auth-store";
import { authApi } from "@/lib/api/auth-api";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ConfirmActionDialog } from "@/components/common/ConfirmActionDialog";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";

interface AppShellProps {
  children: React.ReactNode;
  title?: string;
}

export function AppShell({ children, title }: AppShellProps) {
  const { sidebarOpen } = useUiStore();
  const { clearAuth, isAuthenticated } = useAuthStore();
  const router = useRouter();
  const [showIdleWarning, setShowIdleWarning] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useIdleTimeout({
    enabled: isAuthenticated,
    onWarn: () => setShowIdleWarning(true),
    onTimeout: async () => {
      setShowIdleWarning(false);
      await authApi.logout();
      clearAuth();
      router.push("/login");
    },
  });

  return (
    <TooltipProvider delayDuration={300}>
      <div className="flex h-screen min-h-[480px] overflow-hidden bg-background">
        {/* Sidebar */}
        <div
          className={cn(
            "hidden shrink-0 flex-col transition-all duration-200 ease-in-out lg:flex",
            sidebarOpen ? "w-56" : "w-14"
          )}
        >
          <Sidebar collapsed={!sidebarOpen} />
        </div>

        {/* Main */}
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <Topbar
            title={title}
            onOpenMobileNav={() => setMobileNavOpen(true)}
          />
          <main className="min-h-0 flex-1 overflow-y-auto">
            <div className="mx-auto w-full max-w-[1680px] px-4 py-5 sm:px-6 sm:py-7 xl:px-8">
              {children}
            </div>
          </main>
          <footer className="shrink-0 border-t border-border/70 bg-card/60 px-4 py-2 text-center sm:px-6">
            <p className="text-[10px] text-muted-foreground">{PRIVACY_FOOTER}</p>
          </footer>
        </div>
      </div>

      <Dialog open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
        <DialogContent className="left-0 top-0 h-[100dvh] w-[min(20rem,88vw)] max-w-none translate-x-0 translate-y-0 gap-0 rounded-none border-0 p-0 sm:rounded-none">
          <DialogTitle className="sr-only">Admin navigation</DialogTitle>
          <Sidebar
            collapsed={false}
            onNavigate={() => setMobileNavOpen(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Idle session warning */}
      <ConfirmActionDialog
        open={showIdleWarning}
        title="Session About to Expire"
        description="Your admin session will expire due to inactivity. Do you want to stay logged in?"
        confirmLabel="Stay Logged In"
        cancelLabel="Log Out"
        variant="warning"
        onConfirm={() => setShowIdleWarning(false)}
        onCancel={async () => {
          setShowIdleWarning(false);
          await authApi.logout();
          clearAuth();
          router.push("/login");
        }}
      />
    </TooltipProvider>
  );
}
