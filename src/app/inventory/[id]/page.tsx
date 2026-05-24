import { notFound } from "next/navigation";
import { ItemDetailPageClient } from "@/components/ItemDetailPageClient";
import { getItemWithTransactions } from "@/lib/inventory-queries";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function ItemDetailPage({ params }: PageProps) {
  const { id } = await params;
  const itemId = Number(id);

  if (Number.isNaN(itemId)) {
    notFound();
  }

  const data = await getItemWithTransactions(itemId);

  if (!data) {
    notFound();
  }

  return <ItemDetailPageClient item={data.item} transactions={data.transactions} />;
}
