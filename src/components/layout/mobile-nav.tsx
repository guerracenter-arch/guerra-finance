"use client";

import { Logo } from "@/components/branding/logo";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  BarChart3,
  FileSpreadsheet,
  GitCompare,
  Landmark,
  LayoutDashboard,
  ListOrdered,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/importar", label: "Importar Excel", icon: FileSpreadsheet },
  { href: "/clientes", label: "Clientes", icon: Users },
  { href: "/parcelas", label: "Parcelas", icon: ListOrdered },
  { href: "/extratos", label: "Extratos", icon: Landmark },
  { href: "/receitas-nao-identificadas", label: "Não Identificadas", icon: AlertCircle },
  { href: "/conciliacao", label: "Conciliação", icon: GitCompare },
  { href: "/relatorios", label: "Relatórios", icon: BarChart3 },
];

export function MobileNav({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname();

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 lg:hidden"
            onClick={onClose}
          />
          <motion.aside
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            className="fixed left-0 top-0 bottom-0 z-50 w-72 bg-surface-elevated border-r border-surface-border lg:hidden overflow-y-auto"
          >
            <div className="flex items-center justify-between p-6 border-b border-surface-border">
              <Logo size="sm" />
              <button onClick={onClose} className="p-2 text-graphite-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="p-4 space-y-1">
              {items.map((item) => {
                const Icon = item.icon;
                const active = pathname.startsWith(item.href);
                return (
                  <Link key={item.href} href={item.href} onClick={onClose}>
                    <span
                      className={cn(
                        "flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium",
                        active ? "bg-brand/10 text-brand" : "text-graphite-400"
                      )}
                    >
                      <Icon className="w-5 h-5" />
                      {item.label}
                    </span>
                  </Link>
                );
              })}
            </nav>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
