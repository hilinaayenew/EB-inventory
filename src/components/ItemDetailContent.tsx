import {
  AlertCircle,
  Box,
  Calendar,
  DollarSign,
  LayoutGrid,
  Package,
  Plus,
  ShoppingCart,
  Tag,
  Upload,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { StockHistorySection } from "@/components/StockHistorySection";
import { StockQuantityControls } from "@/components/StockQuantityControls";
import { cloudinaryThumbnail } from "@/lib/cloudinary-image";
import { formatDateOnly } from "@/lib/format-datetime";
import { computeItemStockStats } from "@/lib/item-stock-stats";
import { getStockStatus } from "@/lib/stock-status";
import type { InventoryItem } from "@/types/inventory";
import type { StockTransactionRecord } from "@/types/stock-transaction";

type ItemDetailContentProps = {
  item: InventoryItem;
  transactions: StockTransactionRecord[];
};

function statusBadgeClass(quantity: number): string {
  if (quantity === 0) {
    return "bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-300";
  }
  if (quantity < 10) {
    return "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300";
  }
  return "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300";
}

function statusHint(quantity: number): string {
  if (quantity === 0) return "Restock needed";
  if (quantity < 10) return "Reorder soon";
  return "Healthy levels";
}

export function ItemDetailContent({ item, transactions }: ItemDetailContentProps) {
  const status = getStockStatus(item.quantity);
  const stats = computeItemStockStats(item, transactions);
  const itemCode = item.sku || `INV-${String(item.id).padStart(4, "0")}`;
  const recordBase = `/inventory/${item.id}/record`;
  const imageSrc = item.imageUrl
    ? cloudinaryThumbnail(item.imageUrl, 400)
    : null;

  const infoItems = [
    { label: "SKU", value: itemCode, icon: Tag },
    { label: "Category", value: item.category || "Uncategorized", icon: LayoutGrid },
    { label: "Type", value: "Simple Product", icon: Box },
    { label: "Added on", value: formatDateOnly(item.createdAt), icon: Calendar },
  ];

  const glanceItems = [
    {
      label: "Current Stock",
      value: `${item.quantity} units`,
      icon: Package,
      iconClass: "bg-blue-100 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400",
    },
    {
      label: "Stock Status",
      value: status.label,
      sub: statusHint(item.quantity),
      icon: AlertCircle,
      iconClass:
        "bg-amber-100 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400",
    },
    {
      label: "Average Sale Price",
      value: `$${stats.averageSalePrice.toFixed(2)}`,
      icon: DollarSign,
      iconClass:
        "bg-emerald-100 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400",
    },
    {
      label: "Total Sold",
      value: `${stats.totalSold} units`,
      icon: ShoppingCart,
      iconClass:
        "bg-violet-100 text-violet-600 dark:bg-violet-950/50 dark:text-violet-400",
    },
    {
      label: "Total Restocked",
      value: `${stats.totalRestocked} units`,
      icon: Upload,
      iconClass: "bg-teal-100 text-teal-600 dark:bg-teal-950/50 dark:text-teal-400",
    },
  ];

  return (
    <div className="space-y-6 pt-4">
      <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,280px)_1fr] lg:gap-8">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-surface-muted lg:aspect-square lg:max-h-[280px]">
            {imageSrc ? (
              <Image
                src={imageSrc}
                alt={item.name}
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 280px"
                loading="lazy"
              />
            ) : (
              <div className="flex h-full min-h-[200px] items-center justify-center">
                <Package className="h-16 w-16 text-slate-300 dark:text-slate-600" />
              </div>
            )}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-start gap-4 sm:gap-8">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Unit price
                </p>
                <p className="mt-0.5 text-2xl font-bold text-foreground">
                  ${Number(item.price).toFixed(2)}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Status
                </p>
                <span
                  className={`mt-1 inline-block rounded-full px-3 py-1 text-sm font-semibold ${statusBadgeClass(item.quantity)}`}
                >
                  {status.label}
                </span>
              </div>
              <div>
                <p className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-400">
                  Stock
                </p>
                <StockQuantityControls
                  quantity={item.quantity}
                  decreaseHref={`${recordBase}?type=out`}
                  increaseHref={`${recordBase}?type=in`}
                />
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {infoItems.map(({ label, value, icon: Icon }) => (
                <div
                  key={label}
                  className="rounded-xl border border-border bg-surface-muted/30 px-3 py-3"
                >
                  <div className="mb-1.5 flex items-center gap-1.5 text-slate-400">
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="text-xs">{label}</span>
                  </div>
                  <p className="truncate text-sm font-semibold text-foreground">
                    {value}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              <Link
                href={`${recordBase}?type=out`}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 transition-colors hover:bg-red-100 sm:w-auto sm:py-2.5 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
              >
                <ShoppingCart className="h-4 w-4" />
                Record sale
              </Link>
              <Link
                href={`${recordBase}?type=in`}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-accent-hover sm:w-auto sm:py-2.5"
              >
                <Plus className="h-4 w-4" />
                Add stock
              </Link>
            </div>
          </div>
        </div>
      </div>

      <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-foreground">Stock at a glance</h2>
          <p className="text-sm text-slate-500">
            Summary of this product&apos;s inventory
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {glanceItems.map(
            ({ label, value, sub, icon: Icon, iconClass }) => (
              <div
                key={label}
                className="flex items-start gap-3 rounded-xl border border-border/80 bg-surface-muted/20 p-4"
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${iconClass}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-slate-500">{label}</p>
                  <p className="mt-0.5 text-sm font-semibold text-foreground">
                    {value}
                  </p>
                  {sub && (
                    <p className="mt-0.5 text-xs text-slate-500">{sub}</p>
                  )}
                </div>
              </div>
            ),
          )}
        </div>
      </section>

      <StockHistorySection transactions={transactions} />
    </div>
  );
}
