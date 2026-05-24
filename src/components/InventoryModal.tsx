"use client";

import { X } from "lucide-react";
import { InventoryForm } from "@/components/InventoryForm";
import type { InventoryItem } from "@/types/inventory";

type InventoryModalProps = {
  open: boolean;
  editingItem: InventoryItem | null;
  onSubmit: (formData: FormData) => Promise<boolean>;
  onClose: () => void;
  isSubmitting: boolean;
};

export function InventoryModal({
  open,
  editingItem,
  onSubmit,
  onClose,
  isSubmitting,
}: InventoryModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4">
      <button
        type="button"
        className="absolute inset-0 bg-black/50 backdrop-blur-sm dark:bg-black/70"
        onClick={onClose}
        aria-label="Close modal"
      />
      <div className="relative z-10 max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-surface shadow-2xl sm:max-w-lg sm:rounded-2xl">
        <div className="sticky top-0 flex items-center justify-between border-b border-border bg-surface px-4 py-4 sm:px-6">
          <h2 className="text-lg font-semibold text-foreground">
            {editingItem ? "Edit Inventory Item" : "Add New Item"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-surface-muted hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-4 sm:p-6">
          <InventoryForm
            editingItem={editingItem}
            onSubmit={onSubmit}
            onCancel={onClose}
            isSubmitting={isSubmitting}
            variant="modal"
            onSuccess={onClose}
          />
        </div>
      </div>
    </div>
  );
}
