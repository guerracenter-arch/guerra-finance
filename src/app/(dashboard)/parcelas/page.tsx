"use client";

import { Header } from "@/components/layout/header";
import { Card } from "@/components/ui/card";
import { PaymentStatusBadge } from "@/components/ui/status-badge";
import { Input } from "@/components/ui/input";
import {
  getClients,
  getInstallments,
  initializeStore,
} from "@/lib/data-store";
import { formatCurrency, formatDate } from "@/lib/utils";
import { useEffect, useMemo, useState } from "react";
import type { Installment } from "@/types";
import Link from "next/link";

export default function ParcelasPage() {
  const [installments, setInstallments] = useState<Installment[]>([]);
  const [filter, setFilter] = useState<"all" | "pending" | "overdue" | "paid">("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    initializeStore();
    setInstallments(getInstallments());
  }, []);

  const clients = getClients();

  const filtered = useMemo(() => {
    return installments
      .filter((i) => filter === "all" || i.status === filter)
      .filter((i) => {
        const client = clients.find((c) => c.id === i.client_id);
        const q = search.toLowerCase();
        return (
          !q ||
          client?.name.toLowerCase().includes(q) ||
          client?.unit.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.due_date.localeCompare(b.due_date));
  }, [installments, filter, search, clients]);

  return (
    <>
      <Header title="Parcelas" subtitle="Cronograma de recebíveis por vencimento" />
      <div className="p-4 lg:p-8 space-y-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <Input
            placeholder="Buscar cliente ou unidade..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-md"
          />
          <div className="flex gap-2 flex-wrap">
            {(["all", "pending", "overdue", "paid"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-sm border transition-colors ${
                  filter === f
                    ? "bg-brand/10 border-brand/30 text-brand"
                    : "border-surface-border text-graphite-400"
                }`}
              >
                {f === "all"
                  ? "Todas"
                  : f === "pending"
                    ? "Pendentes"
                    : f === "overdue"
                      ? "Vencidas"
                      : "Pagas"}
              </button>
            ))}
          </div>
        </div>

        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-surface-muted/50 border-b border-surface-border">
                  <th className="p-3 text-left text-graphite-400">Cliente</th>
                  <th className="p-3 text-left text-graphite-400">Unidade</th>
                  <th className="p-3 text-left text-graphite-400">Parcela</th>
                  <th className="p-3 text-left text-graphite-400">Valor</th>
                  <th className="p-3 text-left text-graphite-400">Vencimento</th>
                  <th className="p-3 text-left text-graphite-400">Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((inst) => {
                  const client = clients.find((c) => c.id === inst.client_id);
                  return (
                    <tr
                      key={inst.id}
                      className="border-b border-surface-border/50 hover:bg-surface-muted/30"
                    >
                      <td className="p-3">
                        <Link
                          href={`/clientes/${inst.client_id}`}
                          className="text-graphite-200 hover:text-brand"
                        >
                          {client?.name}
                        </Link>
                      </td>
                      <td className="p-3 text-graphite-500">{client?.unit}</td>
                      <td className="p-3">#{inst.number}</td>
                      <td className="p-3">{formatCurrency(inst.amount)}</td>
                      <td className="p-3">{formatDate(inst.due_date)}</td>
                      <td className="p-3">
                        <PaymentStatusBadge status={inst.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </>
  );
}
