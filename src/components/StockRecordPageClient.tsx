"use client";

import { DashboardShell } from "@/components/DashboardShell";
import { StockRecordForm } from "@/components/StockRecordForm";
import type { StockDirection } from "@/types/stock-transaction";
import type { InventoryItem } from "@/types/inventory";

type StockRecordPageClientProps = {
  item: InventoryItem;
  direction: StockDirection;
};

export function StockRecordPageClient({
  item,
  direction,
}: StockRecordPageClientProps) {
  const isSale = direction === "out";

  return (
    <DashboardShell
      pageTitle={isSale ? "Record sale" : "Add stock"}
      pageSubtitle={`${item.name} · Current stock: ${item.quantity}`}
      backHref={`/inventory/${item.id}`}
      backLabel="Back to item"
    >
      <StockRecordForm item={item} direction={direction} />
    </DashboardShell>
  );
}
