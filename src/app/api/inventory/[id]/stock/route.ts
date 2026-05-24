import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { inventoryItems, stockTransactions } from "@/db/schema";
import { publicApiError } from "@/lib/api-error";
import { justTurnedOutOfStock } from "@/lib/stock-status";

type RouteContext = { params: Promise<{ id: string }> };

async function getItemById(id: number) {
  const [item] = await getDb()
    .select()
    .from(inventoryItems)
    .where(eq(inventoryItems.id, id))
    .limit(1);
  return item;
}

export async function POST(request: Request, context: RouteContext) {
  try {
    const { id: idParam } = await context.params;
    const id = Number(idParam);
    if (Number.isNaN(id)) {
      return NextResponse.json({ error: "Invalid item ID" }, { status: 400 });
    }

    const existing = await getItemById(id);
    if (!existing) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    const body = await request.json();
    const direction = body.direction as string;
    const quantity = Number(body.quantity);
    const partyName = String(body.partyName ?? "").trim();
    const notes = String(body.notes ?? "").trim() || null;

    if (direction !== "in" && direction !== "out") {
      return NextResponse.json(
        { error: "Direction must be 'in' or 'out'" },
        { status: 400 },
      );
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      return NextResponse.json(
        { error: "Quantity must be a positive whole number" },
        { status: 400 },
      );
    }

    if (!partyName) {
      return NextResponse.json(
        {
          error:
            direction === "out"
              ? "Please enter who you sold to"
              : "Please enter who you received stock from",
        },
        { status: 400 },
      );
    }

    const quantityChange = direction === "out" ? -quantity : quantity;
    const quantityAfter = existing.quantity + quantityChange;

    if (quantityAfter < 0) {
      return NextResponse.json(
        { error: "Not enough stock for this sale" },
        { status: 400 },
      );
    }

    const [transaction] = await getDb()
      .insert(stockTransactions)
      .values({
        itemId: id,
        type: direction === "out" ? "sale" : "restock",
        quantityChange,
        quantityBefore: existing.quantity,
        quantityAfter,
        partyName,
        notes,
      })
      .returning();

    const [item] = await getDb()
      .update(inventoryItems)
      .set({
        quantity: quantityAfter,
        updatedAt: new Date(),
      })
      .where(eq(inventoryItems.id, id))
      .returning();

    return NextResponse.json({
      item,
      transaction,
      becameOutOfStock: justTurnedOutOfStock(
        existing.quantity,
        quantityAfter,
      ),
    });
  } catch (error) {
    console.error("POST /api/inventory/[id]/stock:", error);
    return NextResponse.json(
      { error: publicApiError(error, "Failed to update stock") },
      { status: 500 },
    );
  }
}
