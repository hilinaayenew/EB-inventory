"use client";

import { Loader2, Package, Pencil, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { StockQuantityControls } from "@/components/StockQuantityControls";
import { getStockStatus } from "@/lib/stock-status";
import type { InventoryItem } from "@/types/inventory";

type InventoryTableProps = {
  items: InventoryItem[];
  loading: boolean;
  startIndex: number;
  highlightedItemId?: number | null;
  onEdit: (item: InventoryItem) => void;
  onDelete: (id: number) => void;
  deletingId: number | null;
};

function highlightClass(isHighlighted: boolean) {
  return isHighlighted
    ? "ring-2 ring-accent ring-offset-2 ring-offset-background"
    : "";
}

function EmptyState() {
  return (
    <div className="rounded-2xl bg-surface py-16 text-center shadow-sm sm:py-20">
      <Package className="mx-auto mb-3 h-10 w-10 text-slate-300 dark:text-slate-600" />
      <p className="font-medium text-foreground/80">No inventory items found</p>
      <p className="mt-1 text-sm text-slate-400">
        Try adjusting filters or add a new item
      </p>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex items-center justify-center rounded-2xl bg-surface py-20 shadow-sm sm:py-24">
      <Loader2 className="h-8 w-8 animate-spin text-accent" />
    </div>
  );
}

function MobileCard({
  item,
  index,
  startIndex,
  highlighted,
  onStockOut,
  onStockIn,
  onEdit,
  onDelete,
  deletingId,
}: {
  item: InventoryItem;
  index: number;
  startIndex: number;
  highlighted: boolean;
  onStockOut: (item: InventoryItem) => void;
  onStockIn: (item: InventoryItem) => void;
  onEdit: (item: InventoryItem) => void;
  onDelete: (id: number) => void;
  deletingId: number | null;
}) {
  const status = getStockStatus(item.quantity);
  const stockValue = (Number(item.price) * item.quantity).toFixed(2);
  const itemId = item.sku || `INV-${String(item.id).padStart(4, "0")}`;

  return (
    <article
      className={`rounded-2xl border border-border bg-surface p-4 shadow-sm ${highlightClass(highlighted)}`}
    >
      <div className="mb-3 flex items-start justify-between gap-3">
        <Link
          href={`/inventory/${item.id}`}
          prefetch
          className="flex min-w-0 flex-1 items-center gap-3 text-left"
        >
          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-surface-muted">
            {item.imageUrl ? (
              <Image
                src={item.imageUrl}
                alt={item.name}
                fill
                className="object-cover"
                sizes="48px"
              />
            ) : (
              <div className="flex h-full items-center justify-center">
                <Package className="h-5 w-5 text-slate-400" />
              </div>
            )}
          </div>
          <div className="min-w-0">
            <p className="truncate font-semibold text-foreground hover:text-accent">
              {item.name}
            </p>
            <p className="text-xs text-slate-400">{itemId}</p>
          </div>
        </Link>
        <span className="shrink-0 text-xs font-medium text-slate-400">
          #{startIndex + index + 1}
        </span>
      </div>

      <div className="mb-3 grid grid-cols-2 gap-2 text-sm">
        <div className="rounded-lg bg-surface-muted/50 px-3 py-2 dark:bg-slate-700/50">
          <p className="text-xs text-slate-400">Stock Value</p>
          <p className="font-semibold text-foreground">${stockValue}</p>
        </div>
        <div className="flex flex-col items-start rounded-lg bg-surface-muted/50 px-3 py-2 dark:bg-slate-700/50">
          <p className="text-xs text-slate-400">Quantity</p>
          <StockQuantityControls
            quantity={item.quantity}
            size="sm"
            onDecrease={() => onStockOut(item)}
            onIncrease={() => onStockIn(item)}
          />
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-border pt-3">
        <span className={`text-sm font-medium ${status.className}`}>
          {status.label}
        </span>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => onEdit(item)}
            className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-surface-muted hover:text-accent"
            aria-label={`Edit ${item.name}`}
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(item.id)}
            disabled={deletingId === item.id}
            className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-red-500/10 hover:text-red-500 disabled:opacity-50 dark:hover:text-red-400"
            aria-label={`Delete ${item.name}`}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </article>
  );
}

export function InventoryTable({
  items,
  loading,
  startIndex,
  highlightedItemId = null,
  onEdit,
  onDelete,
  deletingId,
}: InventoryTableProps) {
  const router = useRouter();

  const onStockOut = (item: InventoryItem) =>
    router.push(`/inventory/${item.id}/record?type=out`);
  const onStockIn = (item: InventoryItem) =>
    router.push(`/inventory/${item.id}/record?type=in`);

  if (loading) return <LoadingState />;
  if (items.length === 0) return <EmptyState />;

  return (
    <>
      {/* Mobile card list */}
      <div className="space-y-3 md:hidden">
        {items.map((item, index) => (
          <MobileCard
            key={item.id}
            item={item}
            index={index}
            startIndex={startIndex}
            highlighted={item.id === highlightedItemId}
            onStockOut={onStockOut}
            onStockIn={onStockIn}
            onEdit={onEdit}
            onDelete={onDelete}
            deletingId={deletingId}
          />
        ))}
      </div>

      {/* Desktop table */}
      <div className="hidden overflow-hidden rounded-2xl bg-surface shadow-sm md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="bg-surface-muted text-foreground/80">
                <th className="px-4 py-4 font-semibold lg:px-5">S No</th>
                <th className="px-4 py-4 font-semibold lg:px-5">Item ID</th>
                <th className="px-4 py-4 font-semibold lg:px-5">Item Name</th>
                <th className="px-4 py-4 font-semibold lg:px-5">Stock Value</th>
                <th className="px-4 py-4 font-semibold lg:px-5">Quantity</th>
                <th className="px-4 py-4 font-semibold lg:px-5">Status</th>
                <th className="px-4 py-4 text-center font-semibold lg:px-5">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, index) => {
                const status = getStockStatus(item.quantity);
                const stockValue = (
                  Number(item.price) * item.quantity
                ).toFixed(2);

                const highlighted = item.id === highlightedItemId;

                return (
                  <tr
                    key={item.id}
                    className={`border-t border-border transition-colors hover:bg-surface-muted/30 ${highlightClass(highlighted)}`}
                  >
                    <td className="px-4 py-4 text-foreground/70 lg:px-5">
                      {startIndex + index + 1}
                    </td>
                    <td className="px-4 py-4 font-medium text-foreground lg:px-5">
                      {item.sku || `INV-${String(item.id).padStart(4, "0")}`}
                    </td>
                    <td className="px-4 py-4 lg:px-5">
                      <Link
                        href={`/inventory/${item.id}`}
                        prefetch
                        className="flex items-center gap-3 text-left"
                      >
                        <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-surface-muted">
                          {item.imageUrl ? (
                            <Image
                              src={item.imageUrl}
                              alt={item.name}
                              fill
                              className="object-cover"
                              sizes="40px"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center">
                              <Package className="h-4 w-4 text-slate-400" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-foreground hover:text-accent">
                            {item.name}
                          </p>
                          {item.category && (
                            <p className="text-xs text-slate-400">
                              {item.category}
                            </p>
                          )}
                        </div>
                      </Link>
                    </td>
                    <td className="px-4 py-4 font-medium text-foreground lg:px-5">
                      ${stockValue}
                    </td>
                    <td className="px-4 py-4 lg:px-5">
                      <StockQuantityControls
                        quantity={item.quantity}
                        size="sm"
                        onDecrease={() => onStockOut(item)}
                        onIncrease={() => onStockIn(item)}
                      />
                    </td>
                    <td
                      className={`px-4 py-4 font-medium lg:px-5 ${status.className}`}
                    >
                      {status.label}
                    </td>
                    <td className="px-4 py-4 lg:px-5">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEdit(item)}
                          className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-surface-muted hover:text-accent"
                          aria-label={`Edit ${item.name}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(item.id)}
                          disabled={deletingId === item.id}
                          className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-red-500/10 hover:text-red-500 disabled:opacity-50"
                          aria-label={`Delete ${item.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
