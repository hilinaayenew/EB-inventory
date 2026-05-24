"use client";

import { CheckCircle2, XCircle } from "lucide-react";
import type { FeedbackToast } from "@/types/notification";

type FeedbackToastsProps = {
  toasts: FeedbackToast[];
  onDismiss: (id: string) => void;
};

export function FeedbackToasts({ toasts, onDismiss }: FeedbackToastsProps) {
  if (toasts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed left-4 right-4 top-20 z-50 flex flex-col items-center gap-2 sm:left-auto sm:right-6 sm:items-end sm:top-24">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className={`pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border px-4 py-3 shadow-lg ${
            toast.variant === "success"
              ? "border-emerald-200 bg-white dark:border-emerald-900/50 dark:bg-slate-800"
              : "border-red-200 bg-white dark:border-red-900/50 dark:bg-slate-800"
          }`}
        >
          {toast.variant === "success" ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400" />
          )}
          <p className="flex-1 text-sm font-medium text-slate-800 dark:text-slate-100">
            {toast.message}
          </p>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            className="shrink-0 text-xs font-medium text-slate-400 hover:text-slate-600"
            aria-label="Dismiss"
          >
            Dismiss
          </button>
        </div>
      ))}
    </div>
  );
}
