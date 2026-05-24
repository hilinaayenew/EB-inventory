"use client";

import type { ReactNode } from "react";
import { StockAlertProvider } from "@/contexts/StockAlertContext";

export function AppProviders({ children }: { children: ReactNode }) {
  return <StockAlertProvider>{children}</StockAlertProvider>;
}
