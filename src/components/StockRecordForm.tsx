"use client";

import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useStockAlerts } from "@/contexts/StockAlertContext";
import { formatNowLabel } from "@/lib/format-datetime";
import type { StockDirection } from "@/types/stock-transaction";
import type { InventoryItem } from "@/types/inventory";

type StockRecordFormProps = {
  item: InventoryItem;
  direction: StockDirection;
};

export function StockRecordForm({ item, direction }: StockRecordFormProps) {
  const router = useRouter();
  const { addOutOfStockAlert, showSuccess } = useStockAlerts();
  const [quantity, setQuantity] = useState("1");
  const [partyName, setPartyName] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isSale = direction === "out";
  const partyLabel = isSale ? "Sold to" : "Received from";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch(`/api/inventory/${item.id}/stock`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          direction,
          quantity: Number(quantity),
          partyName,
          notes,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Failed to save");
      }

      if (data.becameOutOfStock && data.item) {
        addOutOfStockAlert({ id: data.item.id, name: data.item.name });
      }

      showSuccess(
        isSale ? "Sale recorded successfully" : "Stock added successfully",
      );

      router.push(`/inventory/${item.id}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-foreground outline-none focus:border-accent focus:ring-2 focus:ring-accent/20";

  return (
    <div className="mx-auto w-full max-w-lg pt-2 sm:pt-4">
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-border bg-surface p-6 shadow-sm"
      >
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground/80">
              Quantity <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              min="1"
              max={isSale ? item.quantity : undefined}
              required
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className={inputClass}
            />
            {isSale && (
              <p className="mt-1 text-xs text-slate-400">
                Maximum available: {item.quantity}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground/80">
              {partyLabel} <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={partyName}
              onChange={(e) => setPartyName(e.target.value)}
              className={inputClass}
              placeholder={isSale ? "Customer or company name" : "Supplier name"}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground/80">
              Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className={`${inputClass} resize-none`}
              placeholder="Optional details..."
            />
          </div>

          <div className="rounded-lg border border-border bg-surface-muted/50 px-3 py-2.5 text-sm text-slate-600 dark:text-slate-400">
            <span className="font-medium text-foreground">Date & time: </span>
            {formatNowLabel()} (saved on submit)
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className={`inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors disabled:opacity-60 ${
              isSale
                ? "bg-red-600 hover:bg-red-700"
                : "bg-accent hover:bg-accent-hover"
            }`}
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {isSale ? "Confirm sale" : "Confirm restock"}
          </button>
        </div>
      </form>
    </div>
  );
}
