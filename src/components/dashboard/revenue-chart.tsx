"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ChartDataPoint } from "@/types";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export function RevenueChart({ data }: { data: ChartDataPoint[] }) {
  return (
    <Card className="col-span-2" glow>
      <CardHeader>
        <CardTitle>Tendência financeira</CardTitle>
        <p className="text-sm text-graphite-500">Receita vs despesas — últimos 6 meses</p>
      </CardHeader>
      <CardContent>
        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#C9A962" stopOpacity={0.3} />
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
                  borderRadius: "12px",
                }}
                formatter={(value: number) =>
                  new Intl.NumberFormat("pt-BR", {
                    style: "currency",
                    currency: "BRL",
                  }).format(value)
                }
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#C9A962"
                fill="url(#revenueGrad)"
                strokeWidth={2}
                name="Receita"
              />
              <Area
                type="monotone"
                dataKey="profit"
                stroke="#34D399"
                fill="transparent"
                strokeWidth={1.5}
                strokeDasharray="4 4"
                name="Lucro"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
