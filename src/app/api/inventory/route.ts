import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { inventoryItems } from "@/db/schema";

export const dynamic = "force-dynamic";
import { publicApiError } from "@/lib/api-error";
import { isCloudinaryConfigured, uploadImage } from "@/lib/cloudinary";
import { parseInventoryForm, validateInventoryForm } from "@/lib/inventory";

export async function GET() {
  try {
    const items = await getDb()
      .select()
      .from(inventoryItems)
      .orderBy(desc(inventoryItems.createdAt));
    return NextResponse.json(items);
  } catch (error) {
    console.error("GET /api/inventory:", error);
    return NextResponse.json(
      { error: "Failed to fetch inventory items" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const data = parseInventoryForm(formData);
    const validationError = validateInventoryForm(data);
    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    let imageUrl: string | null = null;
    let imagePublicId: string | null = null;

    if (data.image) {
      if (!isCloudinaryConfigured()) {
        return NextResponse.json(
          {
            error:
              "Image upload requires Cloudinary credentials in .env.local (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET)",
          },
          { status: 400 },
        );
      }
      const uploaded = await uploadImage(data.image);
      imageUrl = uploaded.url;
      imagePublicId = uploaded.publicId;
    }

    const [item] = await getDb()
      .insert(inventoryItems)
      .values({
        name: data.name,
        description: data.description || null,
        sku: data.sku || null,
        category: data.category || null,
        quantity: data.quantity,
        price: data.price,
        imageUrl,
        imagePublicId,
      })
      .returning();

    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    console.error("POST /api/inventory:", error);
    return NextResponse.json(
      {
        error: publicApiError(error, "Failed to create inventory item"),
      },
      { status: 500 },
    );
  }
}
