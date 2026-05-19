"use client";

import { MetricCard } from "@/components/dashboard/metric-card";
import { Header } from "@/components/layout/header";
import { Card } from "@/components/ui/card";
import { DelinquencyBadge } from "@/components/ui/status-badge";
import { DEMO_CHART, DEMO_DELINQUENCY_BY_PROJECT } from "@/lib/mock-data";
import {
  computeDashboardMetrics,
  getAgingBuckets,
  getClients,
  initializeStore,
} from "@/lib/data-store";
import { formatCurrency, formatPercent } from "@/lib/utils";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  DollarSign,
  HelpCircle,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export default function DashboardPage() {
  const [metrics, setMetrics] = useState(computeDashboardMetrics());
  const [aging, setAging] = useState(getAgingBuckets());
  const atRisk = getClients()
    .filter((c) => c.delinquency_level === "high" || c.delinquency_level === "critical")
    .slice(0, 5);

  useEffect(() => {
    initializeStore();
    setMetrics(computeDashboardMetrics());
    setAging(getAgingBuckets());
  }, []);

  return (
    <>
      <Header
        title="Dashboard Executivo"
        subtitle="Inteligência de recebíveis · Bravani Caminho das Árvores"
      />
      <div className="p-4 lg:p-8 space-y-8">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-wrap gap-3"
        >
          <Link
            href="/importar"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand text-surface text-sm font-medium hover:bg-brand-light transition-colors"
          >
            <Building2 className="w-4 h-4" />
            Importar planilha do empreendimento
          </Link>
          <Link
            href="/extratos"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-surface-border text-graphite-300 text-sm hover:border-brand/40 transition-colors"
          >
            Conciliar extrato bancário
          </Link>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <MetricCard
            title="Total recebido"
            value={metrics.totalReceived}
            icon={DollarSign}
            delay={0}
          />
          <MetricCard
            title="A receber"
            value={metrics.totalPending}
            icon={TrendingUp}
            delay={1}
          />
          <MetricCard
            title="Inadimplência"
            value={metrics.overdueAmount}
            icon={AlertTriangle}
            delay={2}
          />
          <MetricCard
            title="Taxa inadimplência"
            value={metrics.delinquencyRate}
            format="percent"
            icon={AlertTriangle}
            delay={3}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="p-4 flex items-center gap-4">
            <CheckCircle2 className="w-8 h-8 text-emerald-400" />
            <div>
              <p className="text-xs text-graphite-500">Precisão conciliação</p>
              <p className="text-xl font-semibold text-graphite-100">
                {metrics.reconciliationAccuracy.toFixed(1)}%
              </p>
            </div>
          </Card>
          <Card className="p-4 flex items-center gap-4">
            <HelpCircle className="w-8 h-8 text-amber-400" />
            <div>
              <p className="text-xs text-graphite-500">Receitas não identificadas</p>
              <p className="text-xl font-semibold text-graphite-100">
                {formatCurrency(metrics.unidentifiedVolume)}
              </p>
            </div>
          </Card>
          <Card className="p-4 flex items-center gap-4">
            <TrendingUp className="w-8 h-8 text-brand" />
            <div>
              <p className="text-xs text-graphite-500">Previsão 30 dias</p>
              <p className="text-xl font-semibold text-graphite-100">
                {formatCurrency(metrics.forecastNext30)}
              </p>
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <Card className="p-6 xl:col-span-2" glow>
            <h3 className="text-lg font-semibold text-graphite-100 mb-1">
              Evolução de recebimentos
            </h3>
            <p className="text-sm text-graphite-500 mb-4">Recebido vs pendente · 6 meses</p>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={DEMO_CHART}>
                  <defs>
                    <linearGradient id="recvGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#C9A962" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#C9A962" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#232326" />
                  <XAxis dataKey="month" stroke="#6B6B72" fontSize={12} />
                  <YAxis
                    stroke="#6B6B72"
                    fontSize={12}
                    tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "#161618",
                      border: "1px solid #232326",
                      borderRadius: 12,
                    }}
                    formatter={(v: number) => formatCurrency(v)}
                  />
                  <Area
                    type="monotone"
                    dataKey="received"
                    stroke="#C9A962"
                    fill="url(#recvGrad)"
                    name="Recebido"
                  />
                  <Area
                    type="monotone"
                    dataKey="forecast"
                    stroke="#34D399"
                    fill="transparent"
                    strokeDasharray="4 4"
                    name="Previsão"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="p-6" glow>
            <h3 className="text-lg font-semibold text-graphite-100 mb-4">
              Aging (vencidos)
            </h3>
            <div className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={aging} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#232326" />
                  <XAxis type="number" stroke="#6B6B72" fontSize={11} />
                  <YAxis
                    type="category"
                    dataKey="label"
                    stroke="#6B6B72"
                    fontSize={11}
                    width={70}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "#161618",
                      border: "1px solid #232326",
                      borderRadius: 12,
                    }}
                    formatter={(v: number) => formatCurrency(v)}
                  />
                  <Bar dataKey="amount" fill="#C9A962" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6">
            <h3 className="font-semibold text-graphite-100 mb-4">
              Inadimplência por empreendimento
            </h3>
            {DEMO_DELINQUENCY_BY_PROJECT.map((p) => (
              <div
                key={p.project}
                className="flex justify-between items-center py-3 border-b border-surface-border last:border-0"
              >
                <div>
                  <p className="text-sm text-graphite-200">{p.project}</p>
                  <p className="text-xs text-graphite-500">
                    {p.clients_at_risk} clientes em risco
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-red-400">
                    {formatCurrency(p.overdue)}
                  </p>
                  <p className="text-xs text-graphite-500">{formatPercent(p.rate)}</p>
                </div>
              </div>
            ))}
          </Card>

          <Card className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-graphite-100">Prioridade de cobrança</h3>
              <Link href="/clientes" className="text-xs text-brand hover:underline">
                Ver todos
              </Link>
            </div>
            <div className="space-y-3">
              {atRisk.map((c) => (
                <Link
                  key={c.id}
                  href={`/clientes/${c.id}`}
                  className="flex justify-between items-center py-2 hover:bg-surface-muted/50 rounded-lg px-2 -mx-2 transition-colors"
                >
                  <div>
                    <p className="text-sm text-graphite-200">{c.name}</p>
                    <p className="text-xs text-graphite-500">{c.unit}</p>
                  </div>
                  <div className="text-right flex flex-col items-end gap-1">
                    <DelinquencyBadge level={c.delinquency_level} />
                    <p className="text-xs text-red-400">
                      {formatCurrency(c.overdue_balance)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
