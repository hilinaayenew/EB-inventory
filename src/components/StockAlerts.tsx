"use client";

import { AlertTriangle, Bell } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { StockAlert } from "@/types/notification";

const TOAST_AUTO_DISMISS_MS = 6000;

type StockAlertsProps = {
  alerts: StockAlert[];
  onOpenAlert: (alert: StockAlert) => void;
};

type StockAlertToastsProps = StockAlertsProps & {
  hiddenToastIds: ReadonlySet<string>;
  onToastExpire: (id: string) => void;
};

function UnreadToast({
  alert,
  onOpen,
  onExpire,
}: {
  alert: StockAlert;
  onOpen: () => void;
  onExpire: () => void;
}) {
  useEffect(() => {
    const timer = window.setTimeout(onExpire, TOAST_AUTO_DISMISS_MS);
    return () => window.clearTimeout(timer);
  }, [onExpire]);

  return (
    <button
      type="button"
      onClick={onOpen}
      className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border border-red-200 bg-white px-4 py-3 text-left shadow-lg transition-colors hover:bg-red-50 dark:border-red-900/50 dark:bg-slate-800 dark:hover:bg-slate-700/80"
    >
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-100 dark:bg-red-950/60">
        <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-slate-900 dark:text-white">
          Out of stock
        </p>
        <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
          {alert.message}
        </p>
        <p className="mt-1 text-xs font-medium text-accent">Click to open</p>
      </div>
    </button>
  );
}

export function StockAlertToasts({
  alerts,
  onOpenAlert,
  hiddenToastIds,
  onToastExpire,
}: StockAlertToastsProps) {
  const visibleToasts = alerts.filter(
    (a) => !a.read && !hiddenToastIds.has(a.id),
  );
  if (visibleToasts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-x-3 top-[4.5rem] z-50 flex flex-col gap-2 sm:inset-x-auto sm:right-6 sm:top-36">
      {visibleToasts.slice(0, 5).map((alert) => (
        <UnreadToast
          key={alert.id}
          alert={alert}
          onOpen={() => onOpenAlert(alert)}
          onExpire={() => onToastExpire(alert.id)}
        />
      ))}
    </div>
  );
}

export function NotificationBell({ alerts, onOpenAlert }: StockAlertsProps) {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const unread = alerts.filter((a) => !a.read);
  const unreadCount = unread.length;

  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  const handleOpen = (alert: StockAlert) => {
    onOpenAlert(alert);
    setOpen(false);
  };

  return (
    <div className="relative" ref={panelRef}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="relative flex h-9 w-9 items-center justify-center text-slate-600 transition-colors hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
        aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
        aria-expanded={open}
      >
        <Bell className="h-5 w-5 stroke-[1.5]" />
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-border bg-surface shadow-xl">
          <div className="border-b border-border px-4 py-3">
            <h3 className="text-sm font-semibold text-foreground">
              Notifications
              {unreadCount > 0 && (
                <span className="ml-2 text-xs font-normal text-slate-500">
                  {unreadCount} unread
                </span>
              )}
            </h3>
          </div>
          <div className="max-h-72 overflow-y-auto">
            {unread.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-slate-500">
                No unread notifications
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {unread.map((alert) => (
                  <li key={alert.id}>
                    <button
                      type="button"
                      onClick={() => handleOpen(alert)}
                      className="flex w-full gap-3 px-4 py-3 text-left transition-colors hover:bg-surface-muted/50"
                    >
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-foreground">
                          Out of stock
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {alert.message}
                        </p>
                        <p className="mt-1 text-xs font-medium text-accent">
                          Click to open
                        </p>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
