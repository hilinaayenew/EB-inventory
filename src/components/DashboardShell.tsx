"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { DashboardHeader } from "@/components/DashboardHeader";
import { Sidebar } from "@/components/Sidebar";
import { useStockAlerts } from "@/contexts/StockAlertContext";
import { useTheme } from "@/hooks/useTheme";
import type { StockAlert } from "@/types/notification";

type DashboardShellProps = {
  children: ReactNode;
  pageTitle?: string;
  pageSubtitle?: string;
  backHref?: string;
  backLabel?: string;
  headerActions?: ReactNode;
  showSearch?: boolean;
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
  /** Override default notification open behavior (e.g. filter table on home). */
  onOpenAlert?: (alert: StockAlert) => void;
};

export function DashboardShell({
  children,
  pageTitle,
  pageSubtitle,
  backHref,
  backLabel = "Back to inventory",
  headerActions,
  showSearch = false,
  searchQuery = "",
  onSearchChange,
  onOpenAlert: onOpenAlertOverride,
}: DashboardShellProps) {
  const { alerts, openAlert: defaultOpenAlert } = useStockAlerts();
  const { darkMode, toggle: toggleDarkMode } = useTheme();
  const onOpenAlert = onOpenAlertOverride ?? defaultOpenAlert;
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!sidebarOpen) return;
    const onResize = () => {
      if (window.innerWidth >= 1024) setSidebarOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [sidebarOpen]);

  useEffect(() => {
    document.body.style.overflow = sidebarOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [sidebarOpen]);

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardHeader
          showSearch={showSearch}
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
          darkMode={darkMode}
          onToggleDarkMode={toggleDarkMode}
          onMenuClick={() => setSidebarOpen(true)}
          stockAlerts={alerts}
          onOpenAlert={onOpenAlert}
        />

        <main className="flex-1 overflow-auto pb-6">
          {(pageTitle || backHref) && (
            <div className="flex flex-col gap-3 bg-header-strip px-3 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-5 lg:px-8">
              <div className="min-w-0">
                {backHref && (
                  <Link
                    href={backHref}
                    className="mb-2 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-accent dark:text-slate-400"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    {backLabel}
                  </Link>
                )}
                {pageTitle && (
                  <h1 className="text-xl font-bold text-slate-800 dark:text-white sm:text-2xl">
                    {pageTitle}
                  </h1>
                )}
                {pageSubtitle && (
                  <p className="mt-1 text-sm text-slate-500">{pageSubtitle}</p>
                )}
              </div>
              {headerActions && (
                <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap">
                  {headerActions}
                </div>
              )}
            </div>
          )}

          <div className="px-3 sm:px-6 lg:px-8">{children}</div>
        </main>
      </div>
    </div>
  );
}
