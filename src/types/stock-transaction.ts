export type StockDirection = "in" | "out";

export type StockTransactionRecord = {
  id: number;
  itemId: number;
  type: string;
  quantityChange: number;
  quantityBefore: number;
  quantityAfter: number;
  partyName: string | null;
  notes: string | null;
  createdAt: string;
};

export type ItemWithHistory = {
  item: import("@/types/inventory").InventoryItem;
  transactions: StockTransactionRecord[];
};
