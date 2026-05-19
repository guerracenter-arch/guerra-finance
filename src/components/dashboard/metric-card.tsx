"use client";

import { Card } from "@/components/ui/card";
import { formatCurrency, formatPercent } from "@/lib/utils";
import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { TrendingDown, TrendingUp } from "lucide-react";

interface MetricCardProps {
  title: string;
  value: number;
  format?: "currency" | "number" | "percent";
  change?: number;
  icon: LucideIcon;
  delay?: number;
}

export function MetricCard({
  title,
  value,
  format = "currency",
  change,
  icon: Icon,
  delay = 0,
}: MetricCardProps) {
  const display =
    format === "currency"
      ? formatCurrency(value)
      : format === "percent"
        ? formatPercent(value)
        : value.toLocaleString("pt-BR");

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: delay * 0.08 }}
    >
      <Card className="p-5 hover:border-brand/20 transition-colors group" glow>
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-graphite-500 mb-1">{title}</p>
            <p className="text-2xl font-semibold text-graphite-100 tracking-tight">
              {display}
            </p>
            {change !== undefined && (
              <div
                className={`flex items-center gap-1 mt-2 text-xs font-medium ${
                  change >= 0 ? "text-emerald-400" : "text-red-400"
                }`}
              >
                {change >= 0 ? (
                  <TrendingUp className="w-3.5 h-3.5" />
                ) : (
                  <TrendingDown className="w-3.5 h-3.5" />
                )}
                {formatPercent(change)} vs mês anterior
              </div>
            )}
          </div>
          <div className="p-2.5 rounded-xl bg-brand/10 border border-brand/20 group-hover:bg-brand/15 transition-colors">
            <Icon className="w-5 h-5 text-brand" />
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
