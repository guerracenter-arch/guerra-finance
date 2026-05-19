"use client";

import { Header } from "@/components/layout/header";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { DEMO_CLIENTS, DEMO_TRANSACTIONS } from "@/lib/mock-data";
import { formatCurrency, formatDate } from "@/lib/utils";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function ClientProfilePage() {
  const params = useParams();
  const client = DEMO_CLIENTS.find((c) => c.id === params.id);
  const transactions = DEMO_TRANSACTIONS.filter((t) => t.client_id === params.id);

  if (!client) {
    return (
      <>
        <Header title="Cliente não encontrado" />
        <div className="p-8">
          <Link href="/clients" className="text-brand text-sm flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" /> Voltar
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <Header title={client.name} subtitle={client.company || client.email} />
      <div className="p-4 lg:p-8 space-y-6">
        <Link
          href="/clients"
          className="inline-flex items-center gap-2 text-sm text-graphite-400 hover:text-brand"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar para clientes
        </Link>

        <div className="grid lg:grid-cols-3 gap-6">
          <Card className="p-6 lg:col-span-2">
            <h3 className="font-semibold text-graphite-100 mb-4">Informações</h3>
            <dl className="grid sm:grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-graphite-500">E-mail</dt>
                <dd className="text-graphite-200">{client.email}</dd>
              </div>
              <div>
                <dt className="text-graphite-500">Telefone</dt>
                <dd className="text-graphite-200">{client.phone || "—"}</dd>
              </div>
              <div>
                <dt className="text-graphite-500">Receita total</dt>
                <dd className="text-brand font-medium">
                  {formatCurrency(client.total_revenue)}
                </dd>
              </div>
              <div>
                <dt className="text-graphite-500">Tags</dt>
                <dd className="flex gap-2 mt-1 flex-wrap">
                  {client.tags.map((t) => (
                    <Badge key={t}>{t}</Badge>
                  ))}
                </dd>
              </div>
            </dl>
            {client.notes && (
              <div className="mt-6 pt-6 border-t border-surface-border">
                <h4 className="text-sm text-graphite-500 mb-2">Notas</h4>
                <p className="text-sm text-graphite-300">{client.notes}</p>
              </div>
            )}
          </Card>

          <Card className="p-6">
            <h3 className="font-semibold text-graphite-100 mb-4">Status financeiro</h3>
            <Badge
              variant={client.status === "at_risk" ? "danger" : "success"}
              className="mb-4"
            >
              {client.status === "at_risk" ? "Atenção necessária" : "Saudável"}
            </Badge>
            <p className="text-sm text-graphite-500">
              Último pagamento:{" "}
              {client.last_payment_at ? formatDate(client.last_payment_at) : "N/A"}
            </p>
          </Card>
        </div>

        <Card className="p-6">
          <h3 className="font-semibold text-graphite-100 mb-4">
            Histórico de transações
          </h3>
          {transactions.length === 0 ? (
            <p className="text-sm text-graphite-500">Nenhuma transação registrada.</p>
          ) : (
            <div className="space-y-3">
              {transactions.map((tx) => (
                <div
                  key={tx.id}
                  className="flex justify-between py-3 border-b border-surface-border last:border-0"
                >
                  <div>
                    <p className="text-sm text-graphite-200">{tx.description}</p>
                    <p className="text-xs text-graphite-500">{formatDate(tx.date)}</p>
                  </div>
                  <p className="text-sm font-medium text-emerald-400">
                    +{formatCurrency(tx.amount)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
