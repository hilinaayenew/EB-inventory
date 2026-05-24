import { Suspense } from "react";
import { InventoryManager } from "@/components/InventoryManager";
import { getAllInventoryItems } from "@/lib/inventory-queries";

export default async function Home() {
  const initialItems = await getAllInventoryItems();

  return (
    <Suspense fallback={null}>
      <InventoryManager initialItems={initialItems} />
    </Suspense>
  );
}
