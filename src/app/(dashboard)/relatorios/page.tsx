"use client";

import { Header } from "@/components/layout/header";
import { Card } from "@/components/ui/card";
import { MetricCard } from "@/components/dashboard/metric-card";
import {
  computeDashboardMetrics,
  getAgingBuckets,
  initializeStore,
} from "@/lib/data-store";
import { DEMO_CHART, DEMO_DELINQUENCY_BY_PROJECT } from "@/lib/mock-data";
import { formatCurrency, formatPercent } from "@/lib/utils";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DollarSign, PieChart, Target, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";

export default function RelatoriosPage() {
  const [metrics, setMetrics] = useState(computeDashboardMetrics());
  const [aging, setAging] = useState(getAgingBuckets());

  useEffect(() => {
    initializeStore();
    setMetrics(computeDashboardMetrics());
    setAging(getAgingBuckets());
  }, []);

  return (
    <>
      <Header
        title="Relatórios"
        subtitle="Visão executiva para diretoria e financeiro da construtora"
      />
      <div className="p-4 lg:p-8 space-y-8">
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <MetricCard title="Recebido" value={metrics.totalReceived} icon={DollarSign} />
          <MetricCard title="Pendente" value={metrics.totalPending} icon={TrendingUp} />
          <MetricCard
            title="Inadimplência"
            value={metrics.delinquencyRate}
            format="percent"
            icon={Target}
          />
          <MetricCard
            title="Precisão conciliação"
            value={metrics.reconciliationAccuracy}
            format="percent"
            icon={PieChart}
          />
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <Card className="p-6" glow>
            <h3 className="font-semibold text-graphite-100 mb-4">
              Evolução mensal de recebimentos
            </h3>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={DEMO_CHART}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#232326" />
                  <XAxis dataKey="month" stroke="#6B6B72" />
                  <YAxis stroke="#6B6B72" tickFormatter={(v) => `${v / 1000}k`} />
                  <Tooltip
                    contentStyle={{
                      background: "#161618",
                      border: "1px solid #232326",
                      borderRadius: 12,
                    }}
                    formatter={(v: number) => formatCurrency(v)}
                  />
                  <Line
                    type="monotone"
                    dataKey="received"
                    stroke="#C9A962"
                    strokeWidth={2}
                    name="Recebido"
                  />
                  <Line
                    type="monotone"
                    dataKey="forecast"
                    stroke="#34D399"
                    strokeDasharray="4 4"
                    name="Previsão"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="p-6" glow>
            <h3 className="font-semibold text-graphite-100 mb-4">
              Fluxo de caixa projetado
            </h3>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={DEMO_CHART}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#232326" />
                  <XAxis dataKey="month" stroke="#6B6B72" />
                  <YAxis stroke="#6B6B72" tickFormatter={(v) => `${v / 1000}k`} />
                  <Tooltip
                    contentStyle={{
                      background: "#161618",
                      border: "1px solid #232326",
                      borderRadius: 12,
                    }}
                    formatter={(v: number) => formatCurrency(v)}
                  />
                  <Bar dataKey="pending" fill="#4A4A50" name="Pendente" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="received" fill="#C9A962" name="Recebido" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        <Card className="p-6">
          <h3 className="font-semibold text-graphite-100 mb-4">
            Inadimplência por empreendimento
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-surface-border">
                  <th className="p-3 text-left text-graphite-400">Empreendimento</th>
                  <th className="p-3 text-left text-graphite-400">Vencido</th>
                  <th className="p-3 text-left text-graphite-400">Taxa</th>
                  <th className="p-3 text-left text-graphite-400">Clientes em risco</th>
                </tr>
              </thead>
              <tbody>
                {DEMO_DELINQUENCY_BY_PROJECT.map((row) => (
                  <tr key={row.project} className="border-b border-surface-border/50">
                    <td className="p-3">{row.project}</td>
                    <td className="p-3 text-red-400">{formatCurrency(row.overdue)}</td>
                    <td className="p-3">{formatPercent(row.rate)}</td>
                    <td className="p-3">{row.clients_at_risk}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="font-semibold text-graphite-100 mb-2">Aging detalhado</h3>
          <div className="grid sm:grid-cols-4 gap-4 mt-4">
            {aging.map((b) => (
              <div key={b.label} className="p-4 rounded-xl bg-surface-muted border border-surface-border">
                <p className="text-xs text-graphite-500">{b.label}</p>
                <p className="text-lg font-semibold mt-1">{formatCurrency(b.amount)}</p>
                <p className="text-xs text-graphite-600">{b.count} parcelas</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}
