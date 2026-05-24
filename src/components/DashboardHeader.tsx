"use client";

import { Menu, Search } from "lucide-react";
import { NotificationBell } from "@/components/StockAlerts";
import { ThemeToggle } from "@/components/ThemeToggle";
import type { StockAlert } from "@/types/notification";

type DashboardHeaderProps = {
  showSearch?: boolean;
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onMenuClick: () => void;
  stockAlerts: StockAlert[];
  onOpenAlert: (alert: StockAlert) => void;
};

export function DashboardHeader({
  showSearch = false,
  searchQuery = "",
  onSearchChange,
  darkMode,
  onToggleDarkMode,
  onMenuClick,
  stockAlerts,
  onOpenAlert,
}: DashboardHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/60 bg-[#f8fafc] px-3 py-3 dark:border-slate-700 dark:bg-slate-900 sm:px-6 sm:py-4 lg:px-8">
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2 sm:gap-4">
          <button
            type="button"
            onClick={onMenuClick}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-white lg:hidden dark:text-slate-300"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex min-w-0 flex-1 items-center justify-end gap-2 sm:gap-4">
            <ThemeToggle darkMode={darkMode} onToggle={onToggleDarkMode} />
            <NotificationBell alerts={stockAlerts} onOpenAlert={onOpenAlert} />
          </div>
        </div>

        {showSearch && onSearchChange && (
          <div className="relative w-full">
            <input
              type="search"
              placeholder="Search inventory..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full rounded-full border border-slate-200 bg-white py-2.5 pl-4 pr-11 text-base text-slate-700 shadow-sm outline-none transition-colors placeholder:text-slate-400 focus:border-accent focus:ring-2 focus:ring-accent/15 sm:text-sm dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:placeholder:text-slate-500"
            />
            <Search className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          </div>
        )}
      </div>
    </header>
  );
}
