"use client";

import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-16 px-6 text-center"
    >
      <div className="w-14 h-14 rounded-2xl bg-surface-muted border border-surface-border flex items-center justify-center mb-4">
        <Icon className="w-7 h-7 text-graphite-500" />
      </div>
      <h3 className="text-lg font-medium text-graphite-200 mb-2">{title}</h3>
      <p className="text-sm text-graphite-500 max-w-sm mb-6">{description}</p>
      {action}
    </motion.div>
  );
}
