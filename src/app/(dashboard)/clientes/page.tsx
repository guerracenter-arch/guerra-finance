"use client";

import { Header } from "@/components/layout/header";
import { Card } from "@/components/ui/card";
import { DelinquencyBadge } from "@/components/ui/status-badge";
import { Input } from "@/components/ui/input";
import { getClients, getProjects, initializeStore } from "@/lib/data-store";
import { formatCurrency, formatDate } from "@/lib/utils";
import { motion } from "framer-motion";
import { Building2, Search } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { Client } from "@/types";

export default function ClientesPage() {
  const searchParams = useSearchParams();
  const [clients, setClients] = useState<Client[]>([]);
  const [search, setSearch] = useState("");
  const projects = getProjects();
  const imported = searchParams.get("imported");

  useEffect(() => {
    initializeStore();
    setClients(getClients());
  }, []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return clients.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.unit.toLowerCase().includes(q) ||
        c.cpf_cnpj?.includes(q)
    );
  }, [clients, search]);

  return (
    <>
      <Header
        title="Clientes"
        subtitle="Carteira de compradores por unidade e empreendimento"
      />
      <div className="p-4 lg:p-8">
        {imported && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-sm text-emerald-400"
          >
            Importação concluída — clientes e parcelas criados automaticamente.
          </motion.div>
        )}

        <div className="relative max-w-md mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-graphite-500" />
          <Input
            placeholder="Buscar por nome, unidade ou CPF..."
            className="pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="grid gap-4">
          {filtered.map((client, i) => {
            const project = projects.find((p) => p.id === client.project_id);
            const progress =
              client.contract_value > 0
                ? (client.total_paid / client.contract_value) * 100
                : 0;
            return (
              <motion.div
                key={client.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
              >
                <Link href={`/clientes/${client.id}`}>
                  <Card className="p-5 hover:border-brand/30 transition-colors cursor-pointer">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="flex gap-4">
                        <div className="w-12 h-12 rounded-xl bg-brand/10 border border-brand/20 flex items-center justify-center">
                          <Building2 className="w-5 h-5 text-brand" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-medium text-graphite-100">{client.name}</h3>
                            <DelinquencyBadge level={client.delinquency_level} />
                          </div>
                          <p className="text-sm text-graphite-500">
                            {client.unit} · {project?.name}
                          </p>
                          <p className="text-xs text-graphite-600 mt-1">
                            {client.paid_count}/{client.installments_count} parcelas pagas
                          </p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-right lg:text-right">
                        <div>
                          <p className="text-xs text-graphite-500">Contrato</p>
                          <p className="text-sm font-medium">
                            {formatCurrency(client.contract_value)}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-graphite-500">Pago</p>
                          <p className="text-sm font-medium text-emerald-400">
                            {formatCurrency(client.total_paid)}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-graphite-500">Em atraso</p>
                          <p className="text-sm font-medium text-red-400">
                            {formatCurrency(client.overdue_balance)}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-graphite-500">Próx. venc.</p>
                          <p className="text-sm font-medium">
                            {client.next_due_date
                              ? formatDate(client.next_due_date)
                              : "—"}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 h-1.5 rounded-full bg-surface-muted overflow-hidden">
                      <div
                        className="h-full bg-brand rounded-full transition-all"
                        style={{ width: `${Math.min(progress, 100)}%` }}
                      />
                    </div>
                  </Card>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </>
  );
}
