"use client";

import { Header } from "@/components/layout/header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DEMO_BOLETOS } from "@/lib/mock-data";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { PaymentStatus } from "@/types";
import { Bell, Plus } from "lucide-react";
import { useState } from "react";

const statusConfig: Record<
  PaymentStatus,
  { label: string; variant: "success" | "warning" | "danger" | "default" }
> = {
  paid: { label: "Pago", variant: "success" },
  pending: { label: "Pendente", variant: "warning" },
  overdue: { label: "Vencido", variant: "danger" },
  cancelled: { label: "Cancelado", variant: "default" },
  processing: { label: "Processando", variant: "default" },
};

export default function BillingPage() {
  const [boletos, setBoletos] = useState(DEMO_BOLETOS);

  async function sendReminder(id: string) {
    await fetch("/api/billing/reminder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ boletoId: id }),
    });
    setBoletos((prev) =>
      prev.map((b) => (b.id === id ? { ...b, reminder_sent: true } : b))
    );
  }

  return (
    <>
      <Header
        title="Cobranças"
        subtitle="Boletos, lembretes e integração Asaas-ready"
      />
      <div className="p-4 lg:p-8">
        <div className="flex justify-between items-center mb-6">
          <p className="text-sm text-graphite-500">
            Arquitetura preparada para API Asaas (sandbox/produção)
          </p>
          <Button>
            <Plus className="w-4 h-4" />
            Gerar boleto
          </Button>
        </div>

        <Card className="p-4 mb-6 border-brand/20 bg-brand/5">
          <p className="text-sm text-graphite-300">
            <strong className="text-brand">Asaas Integration:</strong> Configure{" "}
            <code className="text-xs bg-surface-muted px-1 rounded">ASAAS_API_KEY</code>{" "}
            no .env para emitir boletos reais. Em demo, dados simulados são exibidos.
          </p>
        </Card>

        <div className="space-y-4">
          {boletos.map((boleto) => {
            const cfg = statusConfig[boleto.status];
            return (
              <Card key={boleto.id} className="p-5">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium text-graphite-100">
                        {boleto.client_name}
                      </h3>
                      <Badge variant={cfg.variant}>{cfg.label}</Badge>
                      {boleto.reminder_sent && (
                        <Badge variant="default">Lembrete enviado</Badge>
                      )}
                    </div>
                    <p className="text-2xl font-semibold text-graphite-100 mt-2">
                      {formatCurrency(boleto.amount)}
                    </p>
                    <p className="text-sm text-graphite-500 mt-1">
                      Vencimento: {formatDate(boleto.due_date)}
                    </p>
                    {boleto.barcode && (
                      <p className="text-xs text-graphite-600 mt-2 font-mono truncate max-w-md">
                        {boleto.barcode}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    {boleto.status !== "paid" && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => sendReminder(boleto.id)}
                        disabled={boleto.reminder_sent}
                      >
                        <Bell className="w-4 h-4" />
                        {boleto.reminder_sent ? "Enviado" : "Lembrete"}
                      </Button>
                    )}
                    <Button variant="outline" size="sm">
                      Ver boleto
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </>
  );
}
