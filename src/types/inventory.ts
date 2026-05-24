export type InventoryItem = {
  id: number;
  name: string;
  description: string | null;
  sku: string | null;
  category: string | null;
  quantity: number;
  price: string;
  imageUrl: string | null;
  imagePublicId: string | null;
  createdAt: string;
  updatedAt: string;
};

export const emptyForm = {
  name: "",
  description: "",
  sku: "",
  category: "",
  quantity: "0",
  price: "0",
};
