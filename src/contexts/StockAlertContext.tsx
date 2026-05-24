"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { FeedbackToasts } from "@/components/FeedbackToasts";
import { StockAlertToasts } from "@/components/StockAlerts";
import type { FeedbackToast, StockAlert } from "@/types/notification";

const PENDING_ALERTS_KEY = "inventory-pending-stock-alerts";

type StockAlertContextValue = {
  alerts: StockAlert[];
  hiddenToastIds: ReadonlySet<string>;
  addOutOfStockAlert: (item: { id: number; name: string }) => void;
  openAlert: (alert: StockAlert) => void;
  hideToast: (id: string) => void;
  markAlertRead: (id: string) => void;
  showSuccess: (message: string) => void;
  showError: (message: string) => void;
};

const StockAlertContext = createContext<StockAlertContextValue | null>(null);

function loadPendingAlerts(): StockAlert[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = sessionStorage.getItem(PENDING_ALERTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as StockAlert[];
    sessionStorage.removeItem(PENDING_ALERTS_KEY);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function savePendingAlerts(alerts: StockAlert[]) {
  try {
    sessionStorage.setItem(PENDING_ALERTS_KEY, JSON.stringify(alerts));
  } catch {
    /* ignore quota errors */
  }
}

function createOutOfStockAlert(item: { id: number; name: string }): StockAlert {
  return {
    id: crypto.randomUUID(),
    itemId: item.id,
    itemName: item.name,
    message: `"${item.name}" is now out of stock.`,
    createdAt: Date.now(),
    read: false,
  };
}

export function StockAlertProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [alerts, setAlerts] = useState<StockAlert[]>([]);
  const [hiddenToastIds, setHiddenToastIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [feedbackToasts, setFeedbackToasts] = useState<FeedbackToast[]>([]);

  useEffect(() => {
    const pending = loadPendingAlerts();
    if (pending.length > 0) {
      setAlerts((prev) => [...pending, ...prev]);
    }
  }, []);

  const hideToast = useCallback((id: string) => {
    setHiddenToastIds((prev) => new Set(prev).add(id));
  }, []);

  const markAlertRead = useCallback((id: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, read: true } : a)),
    );
  }, []);

  const dismissFeedback = useCallback((id: string) => {
    setFeedbackToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showFeedback = useCallback(
    (message: string, variant: FeedbackToast["variant"]) => {
      const id = crypto.randomUUID();
      setFeedbackToasts((prev) => [...prev, { id, message, variant }]);
      window.setTimeout(() => dismissFeedback(id), 5000);
    },
    [dismissFeedback],
  );

  const showSuccess = useCallback(
    (message: string) => showFeedback(message, "success"),
    [showFeedback],
  );

  const showError = useCallback(
    (message: string) => showFeedback(message, "error"),
    [showFeedback],
  );

  const addOutOfStockAlert = useCallback((item: { id: number; name: string }) => {
    const alert = createOutOfStockAlert(item);
    setAlerts((prev) => [alert, ...prev]);
    savePendingAlerts([alert]);
  }, []);

  const openAlert = useCallback(
    (alert: StockAlert) => {
      hideToast(alert.id);
      markAlertRead(alert.id);
      router.push(`/?highlightItem=${alert.itemId}&tab=out-of-stock`);
    },
    [hideToast, markAlertRead, router],
  );

  const value = useMemo(
    () => ({
      alerts,
      hiddenToastIds,
      addOutOfStockAlert,
      openAlert,
      hideToast,
      markAlertRead,
      showSuccess,
      showError,
    }),
    [
      alerts,
      hiddenToastIds,
      addOutOfStockAlert,
      openAlert,
      hideToast,
      markAlertRead,
      showSuccess,
      showError,
    ],
  );

  return (
    <StockAlertContext.Provider value={value}>
      {children}
      <StockAlertToasts
        alerts={alerts}
        onOpenAlert={openAlert}
        hiddenToastIds={hiddenToastIds}
        onToastExpire={hideToast}
      />
      <FeedbackToasts toasts={feedbackToasts} onDismiss={dismissFeedback} />
    </StockAlertContext.Provider>
  );
}

export function useStockAlerts() {
  const ctx = useContext(StockAlertContext);
  if (!ctx) {
    throw new Error("useStockAlerts must be used within StockAlertProvider");
  }
  return ctx;
}
