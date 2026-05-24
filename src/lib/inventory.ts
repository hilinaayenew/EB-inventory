export type InventoryFormData = {
  name: string;
  description: string;
  sku: string;
  category: string;
  quantity: number;
  price: string;
};

export function parseInventoryForm(
  formData: FormData,
): InventoryFormData & { image: File | null } {
  const image = formData.get("image");
  return {
    name: String(formData.get("name") ?? "").trim(),
    description: String(formData.get("description") ?? "").trim(),
    sku: String(formData.get("sku") ?? "").trim(),
    category: String(formData.get("category") ?? "").trim(),
    quantity: Number(formData.get("quantity") ?? 0),
    price: String(formData.get("price") ?? "0"),
    image: image instanceof File && image.size > 0 ? image : null,
  };
}

export function validateInventoryForm(data: InventoryFormData): string | null {
  if (!data.name) return "Name is required";
  if (Number.isNaN(data.quantity) || data.quantity < 0) {
    return "Quantity must be a non-negative number";
  }
  const price = Number(data.price);
  if (Number.isNaN(price) || price < 0) return "Price must be a non-negative number";
  return null;
}
