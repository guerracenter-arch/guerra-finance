"use client";

import { Bell, Menu, Search } from "lucide-react";
import { useState } from "react";
import { MobileNav } from "./mobile-nav";

export function Header({ title, subtitle }: { title: string; subtitle?: string }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 flex items-center justify-between gap-4 px-4 lg:px-8 py-4 border-b border-surface-border bg-surface/80 backdrop-blur-xl">
        <div className="flex items-center gap-4">
          <button
            className="lg:hidden p-2 rounded-lg hover:bg-surface-muted text-graphite-400"
            onClick={() => setMobileOpen(true)}
            aria-label="Menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl font-semibold text-graphite-100">{title}</h1>
            {subtitle && (
              <p className="text-sm text-graphite-500 hidden sm:block">{subtitle}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 px-3 py-2 rounded-xl bg-surface-muted border border-surface-border">
            <Search className="w-4 h-4 text-graphite-500" />
            <input
              type="search"
              placeholder="Buscar..."
              className="bg-transparent text-sm text-graphite-300 placeholder:text-graphite-600 w-40 focus:outline-none"
            />
          </div>
          <button className="relative p-2 rounded-xl hover:bg-surface-muted text-graphite-400">
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-brand rounded-full" />
          </button>
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand to-brand-dark flex items-center justify-center text-surface text-sm font-semibold">
            RG
          </div>
        </div>
      </header>
      <MobileNav open={mobileOpen} onClose={() => setMobileOpen(false)} />
    </>
  );
}
