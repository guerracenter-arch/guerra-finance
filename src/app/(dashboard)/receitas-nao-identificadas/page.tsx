"use client";

import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  applyInstallmentPayment,
  recalcClientBalances,
} from "@/lib/reconciliation";
import {
  getClients,
  getInstallments,
  getMatchingRules,
  getUnidentified,
  setClients,
  setInstallments,
  setMatchingRules,
  setUnidentified,
  getBankTransactions,
  setBankTransactions,
  initializeStore,
} from "@/lib/data-store";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { MatchingRule } from "@/types";
import { useEffect, useState } from "react";

export default function ReceitasNaoIdentificadasPage() {
  const [items, setItems] = useState(getUnidentified());
  const [assigning, setAssigning] = useState<string | null>(null);
  const [clientId, setClientId] = useState("");
  const [installmentId, setInstallmentId] = useState("");

  const clients = getClients();
  const installments = getInstallments();

  useEffect(() => {
    initializeStore();
    setItems(getUnidentified());
  }, []);

  function assign(itemId: string, bankTxId: string) {
    if (!clientId || !installmentId) return;

    const client = clients.find((c) => c.id === clientId);
    let instList = applyInstallmentPayment(
      getInstallments(),
      installmentId,
      new Date().toISOString().split("T")[0]
    );
    const updatedClients = recalcClientBalances(getClients(), instList);
    setInstallments(instList);
    setClients(updatedClients);

    const rules: MatchingRule[] = [
      ...getMatchingRules(),
      {
        id: `rule-${Date.now()}`,
        payer_pattern: items.find((i) => i.id === itemId)?.payer_name || client?.name || "",
        cpf_cnpj: client?.cpf_cnpj,
        client_id: clientId,
        unit: client?.unit,
        created_at: new Date().toISOString(),
      },
    ];
    setMatchingRules(rules);

    setBankTransactions(
      getBankTransactions().map((t) =>
        t.id === bankTxId
          ? {
              ...t,
              status: "manual_matched" as const,
              matched_client_id: clientId,
              matched_installment_id: installmentId,
            }
          : t
      )
    );

    setUnidentified(getUnidentified().filter((u) => u.id !== itemId));
    setItems(getUnidentified());
    setAssigning(null);
    setClientId("");
    setInstallmentId("");
  }

  return (
    <>
      <Header
        title="Receitas Não Identificadas"
        subtitle="Classifique créditos bancários e crie regras para conciliação futura"
      />
      <div className="p-4 lg:p-8 space-y-4 max-w-4xl">
        {items.length === 0 ? (
          <Card className="p-8 text-center text-graphite-500">
            Nenhuma receita pendente de identificação. Importe um extrato em Extratos
            Bancários.
          </Card>
        ) : (
          items.map((item) => (
            <Card key={item.id} className="p-5">
              <div className="flex flex-col sm:flex-row justify-between gap-4">
                <div>
                  <p className="text-lg font-medium text-graphite-100">
                    {formatCurrency(item.amount)}
                  </p>
                  <p className="text-sm text-graphite-500">{item.description}</p>
                  <p className="text-xs text-graphite-600 mt-1">
                    {formatDate(item.date)}
                    {item.payer_name && ` · ${item.payer_name}`}
                  </p>
                </div>
                {assigning === item.id ? (
                  <div className="space-y-2 min-w-[240px]">
                    <select
                      className="w-full h-10 px-3 rounded-xl bg-surface-muted border border-surface-border text-sm"
                      value={clientId}
                      onChange={(e) => {
                        setClientId(e.target.value);
                        setInstallmentId("");
                      }}
                    >
                      <option value="">Cliente</option>
                      {clients.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} — {c.unit}
                        </option>
                      ))}
                    </select>
                    <select
                      className="w-full h-10 px-3 rounded-xl bg-surface-muted border border-surface-border text-sm"
                      value={installmentId}
                      onChange={(e) => setInstallmentId(e.target.value)}
                      disabled={!clientId}
                    >
                      <option value="">Parcela</option>
                      {installments
                        .filter(
                          (i) =>
                            i.client_id === clientId &&
                            (i.status === "pending" || i.status === "overdue")
                        )
                        .map((i) => (
                          <option key={i.id} value={i.id}>
                            #{i.number} — {formatCurrency(i.amount)} —{" "}
                            {formatDate(i.due_date)}
                          </option>
                        ))}
                    </select>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => assign(item.id, item.bank_transaction_id)}
                        disabled={!installmentId}
                      >
                        Confirmar
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setAssigning(null)}
                      >
                        Cancelar
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Button size="sm" onClick={() => setAssigning(item.id)}>
                    Atribuir pagamento
                  </Button>
                )}
              </div>
            </Card>
          ))
        )}
      </div>
    </>
  );
}
