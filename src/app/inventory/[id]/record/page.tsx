import { notFound, redirect } from "next/navigation";
import { StockRecordPageClient } from "@/components/StockRecordPageClient";
import { getInventoryItemById } from "@/lib/inventory-queries";
import type { StockDirection } from "@/types/stock-transaction";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ type?: string }>;
};

export default async function StockRecordPage({
  params,
  searchParams,
}: PageProps) {
  const { id } = await params;
  const { type } = await searchParams;
  const itemId = Number(id);

  if (Number.isNaN(itemId)) {
    notFound();
  }

  const direction: StockDirection | null =
    type === "out" || type === "in" ? type : null;

  if (!direction) {
    redirect(`/inventory/${itemId}`);
  }

  const item = await getInventoryItemById(itemId);

  if (!item) {
    notFound();
  }

  return <StockRecordPageClient item={item} direction={direction} />;
}
