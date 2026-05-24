"use client";

import { Minus, Plus } from "lucide-react";
import Link from "next/link";

type StockQuantityControlsProps = {
  quantity: number;
  onDecrease?: () => void;
  onIncrease?: () => void;
  decreaseHref?: string;
  increaseHref?: string;
  size?: "sm" | "md";
};

export function StockQuantityControls({
  quantity,
  onDecrease,
  onIncrease,
  decreaseHref,
  increaseHref,
  size = "md",
}: StockQuantityControlsProps) {
  const btnClass =
    size === "sm"
      ? "flex h-7 w-7 items-center justify-center rounded-md"
      : "flex h-9 w-9 items-center justify-center rounded-lg";

  const minusClass = `${btnClass} text-slate-600 transition-colors hover:bg-red-100 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-red-950/50`;
  const plusClass = `${btnClass} text-slate-600 transition-colors hover:bg-emerald-100 hover:text-emerald-700 dark:hover:bg-emerald-950/50`;

  return (
    <div className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface-muted/50 p-0.5">
      {decreaseHref ? (
        <Link
          href={decreaseHref}
          onClick={(e) => e.stopPropagation()}
          aria-disabled={quantity === 0}
          className={`${minusClass} ${quantity === 0 ? "pointer-events-none opacity-40" : ""}`}
          aria-label="Record stock out (sale)"
        >
          <Minus className={size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4"} />
        </Link>
      ) : (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDecrease?.();
          }}
          disabled={quantity === 0}
          className={minusClass}
          aria-label="Record stock out (sale)"
        >
          <Minus className={size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4"} />
        </button>
      )}
      <span
        className={`min-w-[2ch] text-center font-semibold text-foreground ${
          size === "sm" ? "px-1 text-sm" : "px-2 text-base"
        }`}
      >
        {quantity}
      </span>
      {increaseHref ? (
        <Link
          href={increaseHref}
          onClick={(e) => e.stopPropagation()}
          className={plusClass}
          aria-label="Record stock in (restock)"
        >
          <Plus className={size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4"} />
        </Link>
      ) : (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onIncrease?.();
          }}
          className={plusClass}
          aria-label="Record stock in (restock)"
        >
          <Plus className={size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4"} />
        </button>
      )}
    </div>
  );
}
