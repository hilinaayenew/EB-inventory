"use client";

import { Calendar, X } from "lucide-react";
import { formatDisplayDate } from "@/lib/date-filter";

type DateFilterProps = {
  selectedDate: string | null;
  onSelectedDateChange: (value: string | null) => void;
};

export function DateFilter({
  selectedDate,
  onSelectedDateChange,
}: DateFilterProps) {
  return (
    <div className="flex w-full shrink-0 items-center gap-2 sm:w-auto">
      <div className="flex items-center gap-1 rounded-lg border border-border bg-surface py-2 pl-3 pr-2 shadow-sm">
        <label className="relative flex cursor-pointer items-center gap-2">
          <Calendar className="h-4 w-4 shrink-0 text-slate-400" aria-hidden />
          <span className="whitespace-nowrap text-sm font-medium text-foreground">
            {selectedDate ? formatDisplayDate(selectedDate) : "All time"}
          </span>
          <input
            type="date"
            value={selectedDate ?? ""}
            onChange={(e) =>
              onSelectedDateChange(e.target.value ? e.target.value : null)
            }
            className="absolute inset-0 cursor-pointer opacity-0"
            aria-label={
              selectedDate
                ? `Filter by ${formatDisplayDate(selectedDate)}`
                : "Filter by date, currently showing all time"
            }
          />
        </label>

        {selectedDate && (
          <button
            type="button"
            onClick={() => onSelectedDateChange(null)}
            className="ml-1 rounded p-1 text-slate-400 hover:bg-surface-muted hover:text-foreground"
            aria-label="Clear date filter and show all time"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
