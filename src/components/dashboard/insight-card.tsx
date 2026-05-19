"use client";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { AIInsight } from "@/types";
import { motion } from "framer-motion";
import { AlertTriangle, Lightbulb, Sparkles, TrendingUp } from "lucide-react";

const icons = {
  summary: Sparkles,
  recommendation: Lightbulb,
  anomaly: AlertTriangle,
  forecast: TrendingUp,
};

const severityVariant = {
  low: "default" as const,
  medium: "warning" as const,
  high: "danger" as const,
};

export function InsightCard({ insight, index }: { insight: AIInsight; index: number }) {
  const Icon = icons[insight.type];

  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Card className="p-4 hover:border-brand/20 transition-colors">
        <div className="flex gap-3">
          <div className="p-2 rounded-lg bg-brand/10 shrink-0">
            <Icon className="w-4 h-4 text-brand" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h4 className="text-sm font-medium text-graphite-200 truncate">
                {insight.title}
              </h4>
              {insight.severity && (
                <Badge variant={severityVariant[insight.severity]} className="shrink-0">
                  {insight.severity}
                </Badge>
              )}
            </div>
            <p className="text-xs text-graphite-500 line-clamp-2">{insight.description}</p>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
