import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { inventoryItems, stockTransactions } from "@/db/schema";
import { publicApiError } from "@/lib/api-error";

export const dynamic = "force-dynamic";
import {
  deleteImage,
  isCloudinaryConfigured,
  uploadImage,
} from "@/lib/cloudinary";
import { parseInventoryForm, validateInventoryForm } from "@/lib/inventory";

type RouteContext = { params: Promise<{ id: string }> };

async function getItemById(id: number) {
  const [item] = await getDb()
    .select()
    .from(inventoryItems)
    .where(eq(inventoryItems.id, id))
    .limit(1);
  return item;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id: idParam } = await context.params;
    const id = Number(idParam);
    if (Number.isNaN(id)) {
      return NextResponse.json({ error: "Invalid item ID" }, { status: 400 });
    }

    const item = await getItemById(id);
    if (!item) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    const transactions = await getDb()
      .select()
      .from(stockTransactions)
      .where(eq(stockTransactions.itemId, id))
      .orderBy(desc(stockTransactions.createdAt));

    return NextResponse.json({ item, transactions });
  } catch (error) {
    console.error("GET /api/inventory/[id]:", error);
    return NextResponse.json(
      { error: "Failed to fetch inventory item" },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request, context: RouteContext) {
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

    const formData = await request.formData();
    const data = parseInventoryForm(formData);
    const validationError = validateInventoryForm(data);
    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    let imageUrl = existing.imageUrl;
    let imagePublicId = existing.imagePublicId;

    const previousImagePublicId = existing.imagePublicId;

    if (data.image) {
      if (!isCloudinaryConfigured()) {
        return NextResponse.json(
          {
            error:
              "Image upload requires Cloudinary credentials in .env.local",
          },
          { status: 400 },
        );
      }
      const uploaded = await uploadImage(data.image);
      imageUrl = uploaded.url;
      imagePublicId = uploaded.publicId;
    }

    const [item] = await getDb()
      .update(inventoryItems)
      .set({
        name: data.name,
        description: data.description || null,
        sku: data.sku || null,
        category: data.category || null,
        quantity: data.quantity,
        price: data.price,
        imageUrl,
        imagePublicId,
        updatedAt: new Date(),
      })
      .where(eq(inventoryItems.id, id))
      .returning();

    if (
      data.image &&
      previousImagePublicId &&
      previousImagePublicId !== imagePublicId
    ) {
      await deleteImage(previousImagePublicId);
    }

    return NextResponse.json(item);
  } catch (error) {
    console.error("PUT /api/inventory/[id]:", error);
    return NextResponse.json(
      {
        error: publicApiError(error, "Failed to update inventory item"),
      },
      { status: 500 },
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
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

    if (existing.imagePublicId) {
      await deleteImage(existing.imagePublicId);
    }

    await getDb().delete(inventoryItems).where(eq(inventoryItems.id, id));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/inventory/[id]:", error);
    return NextResponse.json(
      { error: "Failed to delete inventory item" },
      { status: 500 },
    );
  }
}
