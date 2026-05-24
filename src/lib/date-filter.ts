import type { InventoryItem } from "@/types/inventory";

/** DD-MM-YYYY display */
export function formatDisplayDate(inputDate: string): string {
  const [y, m, d] = inputDate.split("-");
  if (!y || !m || !d) return inputDate;
  return `${d}-${m}-${y}`;
}

function parseInputDate(inputDate: string): Date | null {
  const [y, m, d] = inputDate.split("-").map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

/** `null` = all time. Otherwise match `createdAt` on that calendar day. */
export function matchesSelectedDate(
  item: InventoryItem,
  selectedDate: string | null,
): boolean {
  if (!selectedDate) return true;

  const selected = parseInputDate(selectedDate);
  if (!selected) return true;

  const itemDay = new Date(item.createdAt);
  const itemDate = new Date(
    itemDay.getFullYear(),
    itemDay.getMonth(),
    itemDay.getDate(),
  );

  return itemDate.getTime() === selected.getTime();
}
