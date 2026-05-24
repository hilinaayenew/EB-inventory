"use client";

import { ImagePlus, Loader2 } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { InventoryItem } from "@/types/inventory";
import { emptyForm } from "@/types/inventory";

type InventoryFormProps = {
  editingItem: InventoryItem | null;
  onSubmit: (formData: FormData) => Promise<boolean>;
  onCancel: () => void;
  isSubmitting: boolean;
  variant?: "default" | "modal";
  onSuccess?: () => void;
};

export function InventoryForm({
  editingItem,
  onSubmit,
  onCancel,
  isSubmitting,
  variant = "default",
  onSuccess,
}: InventoryFormProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    setPreview(editingItem?.imageUrl ?? null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, [editingItem]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
  };

  const clearImage = () => {
    setPreview(editingItem?.imageUrl ?? null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const isCreateMode = editingItem === null;
    const formData = new FormData(e.currentTarget);
    const success = await onSubmit(formData);
    if (success) {
      onSuccess?.();
      if (isCreateMode) {
        formRef.current?.reset();
        setPreview(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    }
  };

  const inputClass =
    "w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none focus:border-accent focus:ring-2 focus:ring-accent/20";

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
      {variant === "default" && (
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">
            {editingItem ? "Edit Item" : "Add New Item"}
          </h2>
        </div>
      )}

      <div>
        <label className="mb-1.5 block text-sm font-medium text-foreground/80">
          Product Image
        </label>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-border bg-surface-muted">
            {preview ? (
              <Image
                src={preview}
                alt="Preview"
                fill
                className="object-cover"
                unoptimized={preview.startsWith("blob:")}
              />
            ) : (
              <ImagePlus className="h-7 w-7 text-slate-300" />
            )}
          </div>
          <div className="flex flex-col gap-2">
            <input
              ref={fileInputRef}
              type="file"
              name="image"
              accept="image/*"
              onChange={handleImageChange}
              className="block w-full text-sm text-foreground/70 file:mr-3 file:rounded-lg file:border-0 file:bg-surface-muted file:px-3 file:py-2 file:text-sm file:font-medium file:text-accent"
            />
            {preview && (
              <button
                type="button"
                onClick={clearImage}
                className="text-left text-sm text-slate-500 hover:text-slate-700"
              >
                Clear selected image
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-foreground/80">
            Name <span className="text-red-500">*</span>
          </label>
          <input
            id="name"
            name="name"
            required
            defaultValue={editingItem?.name ?? emptyForm.name}
            key={`name-${editingItem?.id ?? "new"}`}
            className={inputClass}
            placeholder="e.g. Wireless Mouse"
          />
        </div>

        <div>
          <label htmlFor="sku" className="mb-1.5 block text-sm font-medium text-foreground/80">
            SKU / Item ID
          </label>
          <input
            id="sku"
            name="sku"
            defaultValue={editingItem?.sku ?? emptyForm.sku}
            key={`sku-${editingItem?.id ?? "new"}`}
            className={inputClass}
            placeholder="WM-001"
          />
        </div>

        <div>
          <label htmlFor="category" className="mb-1.5 block text-sm font-medium text-foreground/80">
            Category
          </label>
          <input
            id="category"
            name="category"
            defaultValue={editingItem?.category ?? emptyForm.category}
            key={`category-${editingItem?.id ?? "new"}`}
            className={inputClass}
            placeholder="Electronics"
          />
        </div>

        <div>
          <label htmlFor="quantity" className="mb-1.5 block text-sm font-medium text-foreground/80">
            Quantity <span className="text-red-500">*</span>
          </label>
          <input
            id="quantity"
            name="quantity"
            type="number"
            min="0"
            required
            defaultValue={editingItem?.quantity ?? emptyForm.quantity}
            key={`quantity-${editingItem?.id ?? "new"}`}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="price" className="mb-1.5 block text-sm font-medium text-foreground/80">
            Unit Price ($) <span className="text-red-500">*</span>
          </label>
          <input
            id="price"
            name="price"
            type="number"
            min="0"
            step="0.01"
            required
            defaultValue={editingItem?.price ?? emptyForm.price}
            key={`price-${editingItem?.id ?? "new"}`}
            className={inputClass}
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="description" className="mb-1.5 block text-sm font-medium text-foreground/80">
            Description
          </label>
          <textarea
            id="description"
            name="description"
            rows={2}
            defaultValue={editingItem?.description ?? emptyForm.description}
            key={`description-${editingItem?.id ?? "new"}`}
            className={`${inputClass} resize-none`}
            placeholder="Optional details..."
          />
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {editingItem ? "Update Item" : "Add Item"}
        </button>
        {variant === "modal" && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground/70 transition-colors hover:bg-surface-muted"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
