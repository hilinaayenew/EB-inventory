import type { InventoryItem } from "@/types/inventory";

export type StockFilter = "all" | "in-stock" | "low-stock" | "out-of-stock";

export type StockStatus = {
  label: string;
  className: string;
};

export function getStockStatus(quantity: number): StockStatus {
  if (quantity === 0) {
    return {
      label: "Out of Stock",
      className: "text-red-500 dark:text-red-400",
    };
  }
  if (quantity < 10) {
    return {
      label: "Low Stock",
      className: "text-amber-500 dark:text-amber-400",
    };
  }
  return {
    label: "In Stock",
    className: "text-emerald-500 dark:text-emerald-400",
  };
}

/** True when quantity dropped from in-stock to zero (not already out of stock). */
export function justTurnedOutOfStock(
  previousQuantity: number,
  nextQuantity: number,
): boolean {
  return previousQuantity > 0 && nextQuantity === 0;
}

export function matchesStockFilter(
  item: InventoryItem,
  filter: StockFilter,
): boolean {
  if (filter === "all") return true;
  if (filter === "out-of-stock") return item.quantity === 0;
  if (filter === "low-stock") return item.quantity > 0 && item.quantity < 10;
  return item.quantity >= 10;
}
