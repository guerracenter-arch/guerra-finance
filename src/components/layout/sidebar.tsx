"use client";

import { Logo } from "@/components/branding/logo";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import {
  AlertCircle,
  BarChart3,
  Building2,
  FileSpreadsheet,
  GitCompare,
  Landmark,
  LayoutDashboard,
  ListOrdered,
  LogOut,
  Settings,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { clearDemoSession } from "@/lib/auth/demo";
import { isDemoMode } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/importar", label: "Importar Excel", icon: FileSpreadsheet },
  { href: "/clientes", label: "Clientes", icon: Users },
  { href: "/parcelas", label: "Parcelas", icon: ListOrdered },
  { href: "/extratos", label: "Extratos Bancários", icon: Landmark },
  {
    href: "/receitas-nao-identificadas",
    label: "Receitas Não Identificadas",
    icon: AlertCircle,
  },
  { href: "/conciliacao", label: "Conciliação", icon: GitCompare },
  { href: "/relatorios", label: "Relatórios", icon: BarChart3 },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    if (isDemoMode()) {
      clearDemoSession();
      document.cookie = "guerra_demo_auth=; path=/; max-age=0";
      router.push("/login");
      router.refresh();
      return;
    }
    const { createClient } = await import("@/lib/supabase/client");
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <aside className="hidden lg:flex flex-col w-64 min-h-screen border-r border-surface-border bg-surface-elevated/50 backdrop-blur-xl">
      <div className="p-6 border-b border-surface-border">
        <Link href="/dashboard">
          <Logo size="md" />
        </Link>
        <p className="text-[10px] text-graphite-600 mt-3 uppercase tracking-widest">
          Recebíveis · Construção
        </p>
      </div>
      <nav className="flex-1 p-4 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const active = pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href}>
              <motion.span
                whileHover={{ x: 2 }}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors",
                  active
                    ? "bg-brand/10 text-brand border border-brand/20"
                    : "text-graphite-400 hover:text-graphite-200 hover:bg-surface-muted"
                )}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span className="leading-tight">{item.label}</span>
              </motion.span>
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-surface-border space-y-1">
        <Link
          href="/configuracoes"
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-graphite-400 hover:text-graphite-200 hover:bg-surface-muted"
        >
          <Settings className="w-5 h-5" />
          Configurações
        </Link>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-graphite-400 hover:text-red-400 hover:bg-red-500/5"
        >
          <LogOut className="w-5 h-5" />
          Sair
        </button>
      </div>
    </aside>
  );
}
