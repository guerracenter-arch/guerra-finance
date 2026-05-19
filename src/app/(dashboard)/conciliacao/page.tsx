"use client";

import { Header } from "@/components/layout/header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  getBankTransactions,
  getClients,
  getInstallments,
  getReconciliations,
  initializeStore,
} from "@/lib/data-store";
import { formatDate } from "@/lib/utils";
import { useEffect, useState } from "react";
import type { BankTransaction } from "@/types";

export default function ConciliacaoPage() {
  const [bank, setBank] = useState<BankTransaction[]>([]);
  const [reconciliations, setReconciliations] = useState(
    getReconciliations()
  );

  useEffect(() => {
    initializeStore();
    setBank(getBankTransactions());
    setReconciliations(getReconciliations());
  }, []);

  return (
    <>
      <Header
        title="Conciliação"
        subtitle="Revisão de matches e histórico de baixas automáticas"
      />
      <div className="p-4 lg:p-8 space-y-6">
        <div className="grid sm:grid-cols-3 gap-4">
          <Card className="p-4">
            <p className="text-xs text-graphite-500">Auto-conciliados</p>
            <p className="text-2xl font-semibold text-emerald-400">
              {bank.filter((t) => t.status === "auto_matched").length}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-graphite-500">Aguardando revisão</p>
            <p className="text-2xl font-semibold text-amber-400">
              {bank.filter((t) => t.status === "pending_review").length}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-graphite-500">Total conciliações</p>
            <p className="text-2xl font-semibold">{reconciliations.length}</p>
          </Card>
        </div>

        <Card className="p-6">
          <h3 className="font-semibold text-graphite-100 mb-4">
            Histórico de conciliação
          </h3>
          <div className="space-y-3">
            {reconciliations.map((r) => {
              const client = getClients().find((c) => c.id === r.client_id);
              const inst = getInstallments().find((i) => i.id === r.installment_id);
              return (
                <div
                  key={r.id}
                  className="flex justify-between py-3 border-b border-surface-border last:border-0"
                >
                  <div>
                    <p className="text-sm text-graphite-200">{client?.name}</p>
                    <p className="text-xs text-graphite-500">
                      Parcela #{inst?.number} ·{" "}
                      {r.method === "auto" ? "Automática" : "Manual"}
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge variant="success">
                      {(r.confidence * 100).toFixed(0)}% confiança
                    </Badge>
                    <p className="text-xs text-graphite-600 mt-1">
                      {formatDate(r.created_at)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </>
  );
}
