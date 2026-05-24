"use client";

import { DashboardShell } from "@/components/DashboardShell";
import { ItemDetailContent } from "@/components/ItemDetailContent";
import type { InventoryItem } from "@/types/inventory";
import type { StockTransactionRecord } from "@/types/stock-transaction";

type ItemDetailPageClientProps = {
  item: InventoryItem;
  transactions: StockTransactionRecord[];
};

export function ItemDetailPageClient({
  item,
  transactions,
}: ItemDetailPageClientProps) {
  return (
    <DashboardShell
      pageTitle={item.name}
      pageSubtitle={
        item.sku ? `SKU: ${item.sku}` : `SKU: INV-${String(item.id).padStart(4, "0")}`
      }
      backHref="/"
    >
      <ItemDetailContent item={item} transactions={transactions} />
    </DashboardShell>
  );
}
