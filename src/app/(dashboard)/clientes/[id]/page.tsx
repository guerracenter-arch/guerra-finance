"use client";

import { Header } from "@/components/layout/header";
import { Card } from "@/components/ui/card";
import {
  DelinquencyBadge,
  PaymentStatusBadge,
} from "@/components/ui/status-badge";
import {
  getClientById,
  getInstallmentsByClient,
  getProjects,
  getReconciliations,
  initializeStore,
} from "@/lib/data-store";
import { formatCurrency, formatDate } from "@/lib/utils";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { Client, Installment } from "@/types";

export default function ClienteProfilePage() {
  const params = useParams();
  const id = params.id as string;
  const [client, setClient] = useState<Client | undefined>();
  const [installments, setInstallments] = useState<Installment[]>([]);

  useEffect(() => {
    initializeStore();
    setClient(getClientById(id));
    setInstallments(getInstallmentsByClient(id));
  }, [id]);

  const project = getProjects().find((p) => p.id === client?.project_id);
  const reconciliations = getReconciliations().filter((r) => r.client_id === id);

  if (!client) {
    return (
      <>
        <Header title="Cliente não encontrado" />
        <div className="p-8">
          <Link href="/clientes" className="text-brand text-sm flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" /> Voltar
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <Header title={client.name} subtitle={`${client.unit} · ${project?.name}`} />
      <div className="p-4 lg:p-8 space-y-6 max-w-5xl">
        <Link
          href="/clientes"
          className="inline-flex items-center gap-2 text-sm text-graphite-400 hover:text-brand"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar
        </Link>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Valor do contrato", value: formatCurrency(client.contract_value) },
            { label: "Total pago", value: formatCurrency(client.total_paid), color: "text-emerald-400" },
            { label: "Saldo pendente", value: formatCurrency(client.pending_balance) },
            { label: "Em atraso", value: formatCurrency(client.overdue_balance), color: "text-red-400" },
          ].map((m) => (
            <Card key={m.label} className="p-4">
              <p className="text-xs text-graphite-500">{m.label}</p>
              <p className={`text-lg font-semibold mt-1 ${m.color || "text-graphite-100"}`}>
                {m.value}
              </p>
            </Card>
          ))}
        </div>

        <Card className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <h3 className="font-semibold text-graphite-100">Situação financeira</h3>
            <DelinquencyBadge level={client.delinquency_level} />
          </div>
          <dl className="grid sm:grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-graphite-500">CPF/CNPJ</dt>
              <dd>{client.cpf_cnpj || "—"}</dd>
            </div>
            <div>
              <dt className="text-graphite-500">Contato</dt>
              <dd>{client.phone || client.email || "—"}</dd>
            </div>
            <div>
              <dt className="text-graphite-500">Próximo vencimento</dt>
              <dd>
                {client.next_due_date ? formatDate(client.next_due_date) : "—"}
              </dd>
            </div>
            <div>
              <dt className="text-graphite-500">Parcelas vencidas</dt>
              <dd className="text-red-400">{client.overdue_count}</dd>
            </div>
          </dl>
        </Card>

        <Card className="p-6">
          <h3 className="font-semibold text-graphite-100 mb-4">Histórico de parcelas</h3>
          <div className="space-y-2">
            {installments.map((inst) => (
              <motion
                key={inst.id}
                className="flex flex-wrap justify-between items-center py-3 border-b border-surface-border last:border-0 gap-2"
              >
                <div>
                  <p className="text-sm text-graphite-200">
                    Parcela #{inst.number} — {formatCurrency(inst.amount)}
                  </p>
                  <p className="text-xs text-graphite-500">
                    Venc. {formatDate(inst.due_date)}
                    {inst.paid_date && ` · Pago ${formatDate(inst.paid_date)}`}
                  </p>
                </div>
                <PaymentStatusBadge status={inst.status} />
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="font-semibold text-graphite-100 mb-4">
            Conciliações automáticas
          </h3>
          {reconciliations.length === 0 ? (
            <p className="text-sm text-graphite-500">Nenhuma conciliação registrada ainda.</p>
          ) : (
            <ul className="space-y-2 text-sm text-graphite-400">
              {reconciliations.map((r) => (
                <li key={r.id}>
                  {r.method === "auto" ? "Automática" : "Manual"} — confiança{" "}
                  {(r.confidence * 100).toFixed(0)}% — {formatDate(r.created_at)}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
