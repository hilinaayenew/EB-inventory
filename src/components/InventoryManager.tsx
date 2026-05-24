"use client";

import { AlertCircle, Plus, RefreshCw } from "lucide-react";
import { DateFilter } from "@/components/DateFilter";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { InventoryModal } from "@/components/InventoryModal";
import { InventoryTable } from "@/components/InventoryTable";
import { Pagination } from "@/components/Pagination";
import { useStockAlerts } from "@/contexts/StockAlertContext";
import { matchesSelectedDate } from "@/lib/date-filter";
import {
  justTurnedOutOfStock,
  matchesStockFilter,
  type StockFilter,
} from "@/lib/stock-status";
import type { InventoryItem } from "@/types/inventory";
import type { StockAlert } from "@/types/notification";

const ITEMS_PER_PAGE = 8;

const tabs: { id: StockFilter; label: string }[] = [
  { id: "all", label: "All Items" },
  { id: "in-stock", label: "In Stock" },
  { id: "low-stock", label: "Low Stock" },
  { id: "out-of-stock", label: "Out of Stock" },
];

type InventoryManagerProps = {
  initialItems?: InventoryItem[];
};

export function InventoryManager({ initialItems }: InventoryManagerProps) {
  const searchParams = useSearchParams();
  const { addOutOfStockAlert, hideToast, markAlertRead } = useStockAlerts();
  const [items, setItems] = useState<InventoryItem[]>(initialItems ?? []);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(!initialItems);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<StockFilter>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [highlightedItemId, setHighlightedItemId] = useState<number | null>(
    null,
  );

  const openAlert = useCallback(
    (alert: StockAlert) => {
      hideToast(alert.id);
      markAlertRead(alert.id);
      setActiveTab("out-of-stock");
      setSearchQuery("");

      const outOfStock = items.filter((i) => i.quantity === 0);
      const idx = outOfStock.findIndex((i) => i.id === alert.itemId);
      if (idx >= 0) {
        setCurrentPage(Math.floor(idx / ITEMS_PER_PAGE) + 1);
      }

      setHighlightedItemId(alert.itemId);
      window.setTimeout(() => setHighlightedItemId(null), 4000);
    },
    [items, hideToast, markAlertRead],
  );

  useEffect(() => {
    const highlightId = searchParams.get("highlightItem");
    const tab = searchParams.get("tab");
    if (tab === "out-of-stock") {
      setActiveTab("out-of-stock");
      setSearchQuery("");
    }
    if (highlightId) {
      const itemId = Number(highlightId);
      if (!Number.isNaN(itemId)) {
        const outOfStock = items.filter((i) => i.quantity === 0);
        const idx = outOfStock.findIndex((i) => i.id === itemId);
        if (idx >= 0) {
          setCurrentPage(Math.floor(idx / ITEMS_PER_PAGE) + 1);
        }
        setHighlightedItemId(itemId);
        window.setTimeout(() => setHighlightedItemId(null), 4000);
      }
    }
  }, [searchParams, items]);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/inventory");
      if (!res.ok) throw new Error("Failed to load inventory");
      const data: InventoryItem[] = await res.json();
      setItems(data);
    } catch {
      setError("Could not load inventory. Check your database connection.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!initialItems) {
      fetchItems();
    }
  }, [fetchItems, initialItems]);

  const filteredItems = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    return items.filter((item) => {
      if (!matchesStockFilter(item, activeTab)) return false;
      if (!matchesSelectedDate(item, selectedDate)) return false;
      if (!query) return true;
      return (
        item.name.toLowerCase().includes(query) ||
        (item.sku?.toLowerCase().includes(query) ?? false) ||
        (item.category?.toLowerCase().includes(query) ?? false) ||
        String(item.id).includes(query)
      );
    });
  }, [items, searchQuery, activeTab, selectedDate]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / ITEMS_PER_PAGE));
  const paginatedItems = filteredItems.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, activeTab, selectedDate]);

  const openCreateModal = () => {
    setEditingItem(null);
    setModalOpen(true);
  };

  const openEditModal = (item: InventoryItem) => {
    setEditingItem(item);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingItem(null);
  };

  const handleSubmit = async (formData: FormData): Promise<boolean> => {
    setIsSubmitting(true);
    setError(null);
    const itemBeingEdited = editingItem;
    try {
      const url = itemBeingEdited
        ? `/api/inventory/${itemBeingEdited.id}`
        : "/api/inventory";
      const method = itemBeingEdited ? "PUT" : "POST";

      const res = await fetch(url, { method, body: formData });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error ?? "Request failed");
      }

      if (itemBeingEdited) {
        if (
          justTurnedOutOfStock(itemBeingEdited.quantity, data.quantity)
        ) {
          addOutOfStockAlert(data);
        }
        setItems((prev) =>
          prev.map((item) => (item.id === data.id ? data : item)),
        );
      } else {
        setItems((prev) => [data, ...prev]);
      }
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this inventory item? This cannot be undone.")) return;

    setDeletingId(id);
    setError(null);
    try {
      const res = await fetch(`/api/inventory/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Delete failed");
      }
      setItems((prev) => prev.filter((item) => item.id !== id));
      if (editingItem?.id === id) closeModal();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeletingId(null);
    }
  };

  const headerActions = (
    <>
      <button
        type="button"
        onClick={fetchItems}
        disabled={loading}
        className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-surface px-3 py-2.5 text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-surface-muted disabled:opacity-50 sm:w-auto sm:px-4"
      >
        <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
        <span className="sm:inline">Refresh</span>
      </button>
      <button
        type="button"
        onClick={openCreateModal}
        className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-3 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-accent-hover sm:w-auto sm:px-4"
      >
        <Plus className="h-4 w-4" />
        <span className="truncate">Add Item</span>
      </button>
    </>
  );

  return (
    <DashboardShell
      pageTitle="Inventory History"
      showSearch
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      onOpenAlert={openAlert}
      headerActions={headerActions}
    >
          {error && (
            <div className="mb-4 mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          <div className="mb-4 flex flex-col gap-4 sm:mb-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="-mx-4 flex gap-4 overflow-x-auto border-b border-border px-4 pb-0 scrollbar-thin sm:mx-0 sm:px-0">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`shrink-0 whitespace-nowrap pb-3 text-sm font-medium transition-colors ${
                    activeTab === tab.id
                      ? "border-b-2 border-accent text-accent"
                      : "text-slate-500 hover:text-foreground dark:text-slate-400"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <DateFilter
              selectedDate={selectedDate}
              onSelectedDateChange={setSelectedDate}
            />
          </div>

          <InventoryTable
            items={paginatedItems}
            loading={loading}
            startIndex={(currentPage - 1) * ITEMS_PER_PAGE}
            highlightedItemId={highlightedItemId}
            onEdit={openEditModal}
            onDelete={handleDelete}
            deletingId={deletingId}
          />

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />

      <InventoryModal
        open={modalOpen}
        editingItem={editingItem}
        onSubmit={handleSubmit}
        onClose={closeModal}
        isSubmitting={isSubmitting}
      />
    </DashboardShell>
  );
}
