"use client";

import { Logo } from "@/components/branding/logo";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Building2,
  FileSpreadsheet,
  GitCompare,
  Shield,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";

const features = [
  {
    icon: FileSpreadsheet,
    title: "Importação Excel First",
    desc: "Suba a planilha do empreendimento — clientes, unidades e parcelas são criados automaticamente.",
  },
  {
    icon: GitCompare,
    title: "Conciliação bancária",
    desc: "PDF, CSV ou OFX confrontados com parcelas por valor, nome, CPF e vencimento.",
  },
  {
    icon: TrendingUp,
    title: "Inteligência de inadimplência",
    desc: "Aging, prioridade de cobrança e risco por cliente e por obra.",
  },
  {
    icon: Building2,
    title: "Feito para construtoras",
    desc: "Recebíveis de incorporação e loteamentos — não é CRM genérico.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-surface overflow-hidden">
      <div className="absolute inset-0 bg-hero-glow pointer-events-none" />
      <header className="relative z-10 flex items-center justify-between px-6 lg:px-12 py-6 max-w-7xl mx-auto">
        <Logo size="md" />
        <nav className="flex items-center gap-3">
          <Link href="/login">
            <Button variant="ghost" size="sm">
              Entrar
            </Button>
          </Link>
          <Link href="/register">
            <Button size="sm">
              Começar
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </nav>
      </header>

      <main className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12 pt-12 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-3xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-brand/30 bg-brand/10 text-xs text-brand mb-6">
            <Shield className="w-3.5 h-3.5" />
            Plataforma de recebíveis para construção civil
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-graphite-50 text-balance">
            Concilie recebíveis de obra com{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-light to-brand">
              precisão de fintech
            </span>
          </h1>
          <p className="mt-6 text-lg text-graphite-400 max-w-2xl mx-auto">
            Guerra Finance importa sua planilha Excel, monitora parcelas e concilia
            extratos bancários automaticamente — do empreendimento à baixa contábil.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-10">
            <Link href="/register">
              <Button size="lg" className="min-w-[220px]">
                Importar minha planilha
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="outline" size="lg" className="min-w-[220px]">
                Acessar plataforma
              </Button>
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="mt-16 p-6 rounded-2xl border border-surface-border bg-surface-card/40"
        >
          <p className="text-center text-sm text-graphite-500 mb-4">
            Exemplo: <strong className="text-brand">Bravani Caminho das Árvores.xlsx</strong>
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            {[
              { l: "Recebido", v: "R$ 1,9M" },
              { l: "Em aberto", v: "R$ 820k" },
              { l: "Inadimplência", v: "8,4%" },
              { l: "Conciliação", v: "94%" },
            ].map((s) => (
              <div key={s.l} className="p-4 rounded-xl bg-surface-muted">
                <p className="text-xs text-graphite-500">{s.l}</p>
                <p className="text-xl font-semibold text-graphite-100 mt-1">{s.v}</p>
              </div>
            ))}
          </div>
        </motion.div>

        <section className="mt-20 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 + i * 0.08 }}
              className="p-6 rounded-2xl border border-surface-border bg-surface-card/40 hover:border-brand/30 transition-colors"
            >
              <div className="w-10 h-10 rounded-xl bg-brand/10 flex items-center justify-center mb-4">
                <f.icon className="w-5 h-5 text-brand" />
              </div>
              <h3 className="font-medium text-graphite-200">{f.title}</h3>
              <p className="text-sm text-graphite-500 mt-2">{f.desc}</p>
            </motion.div>
          ))}
        </section>
      </main>

      <footer className="relative z-10 border-t border-surface-border py-8 text-center text-sm text-graphite-600">
        © {new Date().getFullYear()} Guerra Finance · Recebíveis & conciliação para construção
      </footer>
    </div>
  );
}
