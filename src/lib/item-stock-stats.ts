import type { InventoryItem } from "@/types/inventory";
import type { StockTransactionRecord } from "@/types/stock-transaction";

export type ItemStockStats = {
  totalSold: number;
  totalRestocked: number;
  averageSalePrice: number;
};

export function computeItemStockStats(
  item: InventoryItem,
  transactions: StockTransactionRecord[],
): ItemStockStats {
  let totalSold = 0;
  let totalRestocked = 0;

  for (const tx of transactions) {
    if (tx.type === "sale" || tx.quantityChange < 0) {
      totalSold += Math.abs(tx.quantityChange);
    } else {
      totalRestocked += tx.quantityChange;
    }
  }

  return {
    totalSold,
    totalRestocked,
    averageSalePrice: Number(item.price),
  };
}
