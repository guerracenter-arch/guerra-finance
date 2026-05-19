"use client";

import { Logo } from "@/components/branding/logo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";
import { ArrowRight, FileSpreadsheet, Landmark } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

const steps = [
  {
    icon: FileSpreadsheet,
    title: "Importe sua planilha",
    desc: "Excel do empreendimento com clientes e parcelas",
  },
  {
    icon: Landmark,
    title: "Concilie o banco",
    desc: "PDF, CSV ou OFX com baixa automática",
  },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);

  function finish() {
    document.cookie = "guerra_demo_auth=true; path=/; max-age=604800";
    router.push("/importar");
  }

  return (
    <div className="min-h-screen bg-surface flex flex-col items-center justify-center p-6">
      <Logo size="lg" className="mb-12" />
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg"
      >
        <Card className="p-8">
          <div className="flex items-center gap-3 mb-6">
            {(() => {
              const Icon = steps[step].icon;
              return (
                <div className="p-3 rounded-xl bg-brand/10">
                  <Icon className="w-6 h-6 text-brand" />
                </div>
              );
            })()}
            <div>
              <h2 className="text-xl font-semibold text-graphite-100">
                {steps[step].title}
              </h2>
              <p className="text-sm text-graphite-500">{steps[step].desc}</p>
            </div>
          </div>
          <p className="text-sm text-graphite-400 mb-6">
            Guerra Finance foi desenhado para construtoras e incorporadoras. Sem
            cadastro manual de clientes — comece pela planilha do empreendimento.
          </p>
          <Button
            className="w-full"
            onClick={() => {
              if (step < steps.length - 1) setStep(step + 1);
              else finish();
            }}
          >
            {step < steps.length - 1 ? "Continuar" : "Ir para importação"}
            <ArrowRight className="w-4 h-4" />
          </Button>
        </Card>
      </motion.div>
    </div>
  );
}
