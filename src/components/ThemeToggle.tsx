"use client";

import { Moon, Sun } from "lucide-react";

type ThemeToggleProps = {
  darkMode: boolean;
  onToggle: () => void;
};

export function ThemeToggle({ darkMode, onToggle }: ThemeToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={darkMode}
      onClick={onToggle}
      aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
      className={`relative h-8 w-14 shrink-0 rounded-full border transition-colors ${
        darkMode
          ? "border-slate-600 bg-slate-700"
          : "border-slate-200 bg-slate-100"
      }`}
    >
      <span
        className={`absolute top-1 left-1 flex h-6 w-6 items-center justify-center rounded-full bg-white shadow-sm transition-transform duration-200 ${
          darkMode ? "translate-x-6" : "translate-x-0"
        }`}
      >
        {darkMode ? (
          <Sun className="h-3.5 w-3.5 text-amber-500" />
        ) : null}
      </span>
      <Moon
        className={`absolute top-1/2 right-1.5 h-3.5 w-3.5 -translate-y-1/2 transition-opacity ${
          darkMode ? "text-slate-500 opacity-40" : "text-slate-500 opacity-80"
        }`}
      />
    </button>
  );
}
