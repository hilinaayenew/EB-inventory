"use client";

import { Calendar, FileText } from "lucide-react";
import { useMemo, useState } from "react";
import { formatDateTime } from "@/lib/format-datetime";
import type { StockTransactionRecord } from "@/types/stock-transaction";

type ActivityFilter = "all" | "sale" | "restock";

const filterOptions: { value: ActivityFilter; label: string }[] = [
  { value: "all", label: "All activity" },
  { value: "sale", label: "Sales only" },
  { value: "restock", label: "Restocks only" },
];

type StockHistorySectionProps = {
  transactions: StockTransactionRecord[];
};

export function StockHistorySection({ transactions }: StockHistorySectionProps) {
  const [activityFilter, setActivityFilter] = useState<ActivityFilter>("all");

  const filtered = useMemo(() => {
    if (activityFilter === "all") return transactions;
    if (activityFilter === "sale") {
      return transactions.filter(
        (tx) => tx.type === "sale" || tx.quantityChange < 0,
      );
    }
    return transactions.filter(
      (tx) => tx.type !== "sale" && tx.quantityChange > 0,
    );
  }, [transactions, activityFilter]);

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
      <div className="flex flex-col gap-3 border-b border-border bg-surface-muted/40 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Stock history</h2>
          <p className="text-sm text-slate-500">
            Sales, restocks, and quantity changes
          </p>
        </div>
        <label className="relative flex w-full shrink-0 items-center sm:w-auto">
          <Calendar className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
          <select
            value={activityFilter}
            onChange={(e) => setActivityFilter(e.target.value as ActivityFilter)}
            className="w-full appearance-none rounded-lg border border-border bg-surface py-2.5 pl-9 pr-8 text-sm text-foreground shadow-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/15 sm:w-auto sm:py-2"
            aria-label="Filter stock activity"
          >
            {filterOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center px-6 py-14 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/10">
            <FileText className="h-7 w-7 text-accent" />
          </div>
          <p className="text-sm font-medium text-foreground/80">
            No stock movements yet
          </p>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            Use + or − to record a sale or restock.
          </p>
        </div>
      ) : (
        <>
          <div className="space-y-3 p-4 md:hidden">
            {filtered.map((tx) => (
              <article
                key={tx.id}
                className="rounded-xl border border-border bg-surface-muted/20 p-4"
              >
                <div className="mb-2 flex items-start justify-between gap-2">
                  <span
                    className={
                      tx.type === "sale" || tx.quantityChange < 0
                        ? "rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-700 dark:bg-red-950/50 dark:text-red-300"
                        : "rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                    }
                  >
                    {tx.type === "sale" || tx.quantityChange < 0
                      ? "Sale"
                      : "Restock"}
                  </span>
                  <span
                    className={`text-sm font-bold ${
                      tx.quantityChange < 0 ? "text-red-600" : "text-emerald-600"
                    }`}
                  >
                    {tx.quantityChange > 0 ? "+" : ""}
                    {tx.quantityChange}
                  </span>
                </div>
                <p className="text-sm text-foreground/80">
                  {formatDateTime(tx.createdAt)}
                </p>
                <p className="mt-1 text-sm text-foreground">
                  {tx.partyName ?? "—"}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  After: {tx.quantityAfter}
                  {tx.notes ? ` · ${tx.notes}` : ""}
                </p>
              </article>
            ))}
          </div>
          <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="bg-surface-muted text-foreground/80">
                <th className="px-4 py-3 font-semibold lg:px-6">Date & time</th>
                <th className="px-4 py-3 font-semibold lg:px-6">Type</th>
                <th className="px-4 py-3 font-semibold lg:px-6">Change</th>
                <th className="px-4 py-3 font-semibold lg:px-6">Party</th>
                <th className="px-4 py-3 font-semibold lg:px-6">After</th>
                <th className="px-4 py-3 font-semibold lg:px-6">Notes</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((tx) => (
                <tr
                  key={tx.id}
                  className="border-t border-border hover:bg-surface-muted/30"
                >
                  <td className="whitespace-nowrap px-4 py-3 text-foreground/80 lg:px-6">
                    {formatDateTime(tx.createdAt)}
                  </td>
                  <td className="px-4 py-3 lg:px-6">
                    <span
                      className={
                        tx.type === "sale" || tx.quantityChange < 0
                          ? "font-medium text-red-600 dark:text-red-400"
                          : "font-medium text-emerald-600 dark:text-emerald-400"
                      }
                    >
                      {tx.type === "sale" || tx.quantityChange < 0
                        ? "Sale"
                        : "Restock"}
                    </span>
                  </td>
                  <td
                    className={`px-4 py-3 font-medium lg:px-6 ${
                      tx.quantityChange < 0
                        ? "text-red-600"
                        : "text-emerald-600"
                    }`}
                  >
                    {tx.quantityChange > 0 ? "+" : ""}
                    {tx.quantityChange}
                  </td>
                  <td className="px-4 py-3 text-foreground lg:px-6">
                    {tx.partyName ?? "—"}
                  </td>
                  <td className="px-4 py-3 font-medium text-foreground lg:px-6">
                    {tx.quantityAfter}
                  </td>
                  <td className="max-w-[200px] truncate px-4 py-3 text-slate-500 lg:px-6">
                    {tx.notes ?? "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </>
      )}
    </section>
  );
}
