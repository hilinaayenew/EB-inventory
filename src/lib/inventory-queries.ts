import "server-only";

import { cache } from "react";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { inventoryItems, stockTransactions } from "@/db/schema";
import type { InventoryItem } from "@/types/inventory";
import type { StockTransactionRecord } from "@/types/stock-transaction";

function serializeItem(
  item: typeof inventoryItems.$inferSelect,
): InventoryItem {
  return {
    ...item,
    price: String(item.price),
    createdAt:
      item.createdAt instanceof Date
        ? item.createdAt.toISOString()
        : String(item.createdAt),
    updatedAt:
      item.updatedAt instanceof Date
        ? item.updatedAt.toISOString()
        : String(item.updatedAt),
  };
}

function serializeTransaction(
  tx: typeof stockTransactions.$inferSelect,
): StockTransactionRecord {
  return {
    ...tx,
    createdAt:
      tx.createdAt instanceof Date
        ? tx.createdAt.toISOString()
        : String(tx.createdAt),
  };
}

export const getAllInventoryItems = cache(async (): Promise<InventoryItem[]> => {
  const rows = await getDb()
    .select()
    .from(inventoryItems)
    .orderBy(desc(inventoryItems.createdAt));
  return rows.map(serializeItem);
});

export const getInventoryItemById = cache(
  async (id: number): Promise<InventoryItem | null> => {
    const [row] = await getDb()
      .select()
      .from(inventoryItems)
      .where(eq(inventoryItems.id, id))
      .limit(1);
    return row ? serializeItem(row) : null;
  },
);

export const getItemWithTransactions = cache(async (id: number) => {
  const item = await getInventoryItemById(id);
  if (!item) return null;

  const transactions = await getDb()
    .select()
    .from(stockTransactions)
    .where(eq(stockTransactions.itemId, id))
    .orderBy(desc(stockTransactions.createdAt));

  return {
    item,
    transactions: transactions.map(serializeTransaction),
  };
});
