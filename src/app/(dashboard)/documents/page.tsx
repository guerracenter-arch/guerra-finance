"use client";

import { Header } from "@/components/layout/header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { DEMO_DOCUMENTS } from "@/lib/mock-data";
import { formatDate } from "@/lib/utils";
import { motion } from "framer-motion";
import { FileText, Loader2, Upload } from "lucide-react";
import { useCallback, useState } from "react";

const typeLabels: Record<string, string> = {
  bank_statement: "Extrato",
  invoice: "Nota fiscal",
  receipt: "Recibo",
  payment_confirmation: "Comprovante",
};

export default function DocumentsPage() {
  const [documents, setDocuments] = useState(DEMO_DOCUMENTS);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const processFile = useCallback(async (file: File) => {
    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/documents/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.document) {
        setDocuments((prev) => [data.document, ...prev]);
        return;
      }
    } catch {
      setDocuments((prev) => [
        {
          id: `d-${Date.now()}`,
          user_id: "demo",
          name: file.name,
          type: "bank_statement" as const,
          status: "completed" as const,
          summary: "Processado com sucesso (demo)",
          revenues_detected: 1,
          created_at: new Date().toISOString(),
        },
        ...prev,
      ]);
    } finally {
      setUploading(false);
    }
  }, []);

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file?.type === "application/pdf") processFile(file);
  }

  return (
    <>
      <Header
        title="Documentos"
        subtitle="Upload de PDFs com extração inteligente de receitas"
      />
      <div className="p-4 lg:p-8 space-y-6">
        <Card
          className={`p-8 border-dashed transition-colors ${
            dragOver ? "border-brand bg-brand/5" : ""
          }`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
        >
          <div className="flex flex-col items-center text-center">
            {uploading ? (
              <Loader2 className="w-10 h-10 text-brand animate-spin mb-4" />
            ) : (
              <Upload className="w-10 h-10 text-graphite-500 mb-4" />
            )}
            <h3 className="text-lg font-medium text-graphite-200">
              Arraste PDFs aqui
            </h3>
            <p className="text-sm text-graphite-500 mt-2 max-w-md">
              Extratos, notas fiscais, recibos e comprovantes. A IA identifica valores,
              pagadores, categorias e recorrências.
            </p>
            <label className="mt-6 cursor-pointer">
              <input
                type="file"
                accept="application/pdf"
                className="hidden"
                disabled={uploading}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) processFile(file);
                }}
              />
              <span className="inline-flex">
                <Button type="button" disabled={uploading}>
                  Selecionar arquivo
                </Button>
              </span>
            </label>
          </div>
        </Card>

        {documents.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="Nenhum documento"
            description="Faça upload do seu primeiro PDF para começar."
          />
        ) : (
          <div className="grid gap-4">
            {documents.map((doc, i) => (
              <motion.div
                key={doc.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-xl bg-brand/10">
                      <FileText className="w-5 h-5 text-brand" />
                    </div>
                    <div>
                      <p className="font-medium text-graphite-200">{doc.name}</p>
                      <p className="text-sm text-graphite-500 mt-1">{doc.summary}</p>
                      <div className="flex gap-2 mt-2">
                        <Badge variant="brand">
                          {typeLabels[doc.type] || doc.type}
                        </Badge>
                        <Badge
                          variant={
                            doc.status === "completed" ? "success" : "warning"
                          }
                        >
                          {doc.status === "completed" ? "Processado" : doc.status}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <div className="text-right text-sm text-graphite-500">
                    <p>{doc.revenues_detected} receita(s)</p>
                    <p>{formatDate(doc.created_at)}</p>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
