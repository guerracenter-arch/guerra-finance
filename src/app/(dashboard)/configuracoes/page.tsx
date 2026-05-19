"use client";

import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { DEMO_PROJECT } from "@/lib/mock-data";

export default function ConfiguracoesPage() {
  return (
    <>
      <Header title="Configurações" subtitle="Empreendimento e integrações" />
      <div className="p-4 lg:p-8 max-w-2xl space-y-6">
        <Card className="p-6 space-y-4">
          <h3 className="font-semibold text-graphite-100">Empreendimento ativo</h3>
          <Input label="Nome" defaultValue={DEMO_PROJECT.name} />
          <Input label="Incorporadora" defaultValue={DEMO_PROJECT.developer} />
          <Button>Salvar</Button>
        </Card>
        <Card className="p-6">
          <h3 className="font-semibold text-graphite-100 mb-2">Integrações</h3>
          <ul className="text-sm text-graphite-500 space-y-2">
            <li>Supabase — banco de dados e autenticação</li>
            <li>Asaas — boletos e cobranças (opcional)</li>
            <li>OpenAI — insights avançados (opcional)</li>
          </ul>
        </Card>
        <Card className="p-6 border-amber-500/20 bg-amber-500/5">
          <p className="text-sm text-graphite-400">
            Limpar dados demo: remova a chave <code className="text-xs">gf_initialized</code>{" "}
            do localStorage do navegador e recarregue a página.
          </p>
        </Card>
      </div>
    </>
  );
}
