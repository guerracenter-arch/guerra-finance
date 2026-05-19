"use client";

import { Header } from "@/components/layout/header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { DEMO_CLIENTS } from "@/lib/mock-data";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { ClientStatus } from "@/types";
import { motion } from "framer-motion";
import { Plus, Search, Users } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

const statusLabels: Record<ClientStatus, string> = {
  active: "Ativo",
  inactive: "Inativo",
  at_risk: "Em risco",
  vip: "VIP",
};

const statusVariant: Record<
  ClientStatus,
  "default" | "success" | "warning" | "vip" | "danger"
> = {
  active: "success",
  inactive: "default",
  at_risk: "danger",
  vip: "vip",
};

export default function ClientsPage() {
  const [search, setSearch] = useState("");
  const clients = useMemo(() => {
    const q = search.toLowerCase();
    return DEMO_CLIENTS.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.company?.toLowerCase().includes(q)
    );
  }, [search]);

  return (
    <>
      <Header title="Clientes" subtitle="CRM financeiro dos seus clientes" />
      <div className="p-4 lg:p-8">
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-graphite-500" />
            <Input
              placeholder="Buscar clientes..."
              className="pl-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button>
            <Plus className="w-4 h-4" />
            Novo cliente
          </Button>
        </div>

        {clients.length === 0 ? (
          <EmptyState
            icon={Users}
            title="Nenhum cliente encontrado"
            description="Ajuste sua busca ou adicione um novo cliente."
          />
        ) : (
          <div className="grid gap-4">
            {clients.map((client, i) => (
              <motion.div
                key={client.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
              >
                <Link href={`/clients/${client.id}`}>
                  <Card className="p-5 hover:border-brand/30 transition-colors cursor-pointer">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand/20 to-brand/5 border border-brand/20 flex items-center justify-center text-brand font-semibold">
                          {client.name.charAt(0)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-medium text-graphite-100">
                              {client.name}
                            </h3>
                            <Badge variant={statusVariant[client.status]}>
                              {statusLabels[client.status]}
                            </Badge>
                          </div>
                          <p className="text-sm text-graphite-500">{client.email}</p>
                          <div className="flex gap-2 mt-2">
                            {client.tags.map((tag) => (
                              <Badge key={tag} variant="default">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-semibold text-graphite-100">
                          {formatCurrency(client.total_revenue)}
                        </p>
                        <p className="text-xs text-graphite-500">
                          Último pagamento:{" "}
                          {client.last_payment_at
                            ? formatDate(client.last_payment_at)
                            : "—"}
                        </p>
                      </div>
                    </div>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
