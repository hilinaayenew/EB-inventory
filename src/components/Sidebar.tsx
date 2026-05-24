"use client";

import {
  BarChart3,
  Boxes,
  Headphones,
  LayoutDashboard,
  LogOut,
  Settings,
  ShoppingBag,
  ShoppingCart,
  X,
} from "lucide-react";
import Image from "next/image";

const navItems = [
  { label: "Dashboard", icon: LayoutDashboard, active: false },
  { label: "Inventory", icon: Boxes, active: true },
  { label: "Orders", icon: ShoppingCart, active: false },
  { label: "Purchase", icon: ShoppingBag, active: false },
  { label: "Reporting", icon: BarChart3, active: false },
  { label: "Support", icon: Headphones, active: false },
  { label: "Settings", icon: Settings, active: false },
];

type SidebarProps = {
  open: boolean;
  onClose: () => void;
};

export function Sidebar({ open, onClose }: SidebarProps) {
  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-black/50 backdrop-blur-sm transition-opacity lg:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={onClose}
        aria-hidden={!open}
      />

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] max-w-[85vw] flex-col bg-[#0d3d47] text-white transition-transform duration-300 ease-in-out dark:bg-[#082a32] lg:static lg:z-auto lg:w-[240px] lg:max-w-none lg:shrink-0 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="relative border-b border-white/10 px-5 py-6 lg:px-6 lg:py-8">
          <button
            type="button"
            onClick={onClose}
            className="absolute right-3 top-3 rounded-lg p-2 text-slate-300 hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="flex flex-col items-center">
            <div className="relative mb-3 h-[72px] w-[72px] overflow-hidden rounded-full ring-[3px] ring-white/30 lg:h-20 lg:w-20">
              <Image
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=160&h=160&fit=crop&crop=face"
                alt="Nirmal Kumar P"
                fill
                className="object-cover"
                sizes="80px"
                priority
              />
            </div>
            <p className="text-center text-sm font-semibold tracking-wide">
              Nirmal Kumar P
            </p>
            <p className="mt-0.5 text-center text-xs text-teal-200/70">
              nirmal@example.com
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4 lg:py-6">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                disabled={!item.active}
                onClick={onClose}
                className={`flex w-full items-center gap-3 rounded-r-full px-4 py-3 text-sm font-medium transition-colors ${
                  item.active
                    ? "bg-[#3d8eb9] text-white shadow-md"
                    : "text-teal-100/60 hover:bg-white/5 hover:text-white disabled:cursor-default disabled:opacity-60"
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          <button
            type="button"
            className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-teal-100/60 transition-colors hover:bg-white/5 hover:text-white"
          >
            <LogOut className="h-5 w-5" />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
