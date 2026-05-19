"use client";

import { motion } from "framer-motion";

export function LoadingScreen({ message = "Carregando..." }: { message?: string }) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-surface">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        className="w-10 h-10 rounded-full border-2 border-brand/30 border-t-brand"
      />
      <p className="mt-4 text-sm text-graphite-400">{message}</p>
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-xl bg-surface-muted ${className ?? "h-4 w-full"}`}
    />
  );
}
