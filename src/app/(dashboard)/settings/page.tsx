"use client";

import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { DEMO_USER } from "@/lib/mock-data";

export default function SettingsPage() {
  return (
    <>
      <Header title="Configurações" subtitle="Perfil e preferências da conta" />
      <div className="p-4 lg:p-8 max-w-2xl space-y-6">
        <Card className="p-6 space-y-4">
          <h3 className="font-semibold text-graphite-100">Perfil</h3>
          <Input label="Nome" defaultValue={DEMO_USER.full_name} />
          <Input label="E-mail" defaultValue={DEMO_USER.email} disabled />
          <Input label="Empresa" defaultValue={DEMO_USER.company_name} />
          <Button>Salvar alterações</Button>
        </Card>
        <Card className="p-6">
          <h3 className="font-semibold text-graphite-100 mb-2">Integrações</h3>
          <p className="text-sm text-graphite-500 mb-4">
            Conecte Supabase, Asaas e OpenAI nas variáveis de ambiente.
          </p>
          <div className="space-y-2 text-xs font-mono text-graphite-600">
            <p>NEXT_PUBLIC_SUPABASE_URL</p>
            <p>ASAAS_API_KEY</p>
            <p>OPENAI_API_KEY</p>
          </div>
        </Card>
      </div>
    </>
  );
}
