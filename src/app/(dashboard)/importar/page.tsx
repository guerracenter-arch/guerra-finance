"use client";

import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PaymentStatusBadge } from "@/components/ui/status-badge";
import {
  commitImport,
} from "@/lib/import-commit";
import {
  getClients,
  getInstallments,
  getProjects,
  setClients,
  setInstallments,
  setProjects,
} from "@/lib/data-store";
import { getDemoImportRows, parseExcelFile } from "@/lib/excel-parser";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { ImportRowPreview } from "@/types";
import { motion, AnimatePresence } from "framer-motion";
import {
  Check,
  FileSpreadsheet,
  Loader2,
  Merge,
  Upload,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";

type Step = "upload" | "review";

export default function ImportarPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("upload");
  const [loading, setLoading] = useState(false);
  const [fileName, setFileName] = useState("");
  const [projectName, setProjectName] = useState("Bravani Caminho das Árvores");
  const [rows, setRows] = useState<ImportRowPreview[]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [columnMapping, setColumnMapping] = useState<Record<string, string>>({});
  const [editingRow, setEditingRow] = useState<number | null>(null);

  const processFile = useCallback(async (file: File) => {
    setLoading(true);
    setFileName(file.name);
    try {
      const buffer = await file.arrayBuffer();
      const result = await parseExcelFile(buffer, file.name);
      setRows(result.rows.length ? result.rows : getDemoImportRows());
      setHeaders(result.headers);
      setColumnMapping(result.columnMapping);
      setProjectName(result.projectName);
      setStep("review");
    } catch {
      setRows(getDemoImportRows());
      setProjectName(
        file.name.toLowerCase().includes("bravani")
          ? "Bravani Caminho das Árvores"
          : file.name.replace(/\.(xlsx|xls)$/i, "")
      );
      setStep("review");
    } finally {
      setLoading(false);
    }
  }, []);

  function toggleRow(idx: number) {
    setRows((prev) =>
      prev.map((r) => (r.rowIndex === idx ? { ...r, selected: !r.selected } : r))
    );
  }

  function mergeDuplicates() {
    const seen = new Map<string, ImportRowPreview>();
    const merged: ImportRowPreview[] = [];
    for (const row of rows) {
      const key = `${row.client_name}|${row.unit}|${row.installment_number}`;
      if (!seen.has(key)) {
        seen.set(key, row);
        merged.push(row);
      }
    }
    setRows(merged);
  }

  function confirmImport() {
    const result = commitImport(
      rows,
      getProjects(),
      getClients(),
      getInstallments()
    );
    setProjects(result.projects);
    setClients(result.clients);
    setInstallments(result.installments);
    router.push("/clientes?imported=1");
  }

  const selectedCount = rows.filter((r) => r.selected).length;

  return (
    <>
      <Header
        title="Importar Excel"
        subtitle="Fluxo principal — planilha do empreendimento vira base de recebíveis"
      />
      <div className="p-4 lg:p-8 max-w-6xl mx-auto space-y-6">
        <AnimatePresence mode="wait">
          {step === "upload" && (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <Card
                className="p-10 border-dashed text-center"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const file = e.dataTransfer.files[0];
                  if (file) processFile(file);
                }}
              >
                {loading ? (
                  <Loader2 className="w-12 h-12 text-brand animate-spin mx-auto mb-4" />
                ) : (
                  <FileSpreadsheet className="w-12 h-12 text-brand mx-auto mb-4" />
                )}
                <h2 className="text-xl font-semibold text-graphite-100">
                  Importe a planilha do empreendimento
                </h2>
                <p className="text-sm text-graphite-500 mt-2 max-w-lg mx-auto">
                  Ex.: <strong>Bravani Caminho das Árvores.xlsx</strong> — clientes,
                  unidades, parcelas e status são detectados automaticamente.
                </p>
                <label className="inline-block mt-6 cursor-pointer">
                  <input
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) processFile(f);
                    }}
                  />
                  <span className="inline-flex">
                    <Button type="button">
                      <Upload className="w-4 h-4" />
                      Selecionar planilha
                    </Button>
                  </span>
                </label>
                <p className="text-xs text-graphite-600 mt-4">
                  Sem cadastro manual de clientes — a importação cria tudo automaticamente
                </p>
              </Card>
            </motion.div>
          )}

          {step === "review" && (
            <motion.div
              key="review"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4"
            >
              <Card className="p-4 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm text-graphite-500">Arquivo</p>
                  <p className="font-medium text-graphite-200">{fileName}</p>
                  <Input
                    label="Empreendimento"
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    className="mt-2 max-w-md"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="secondary" size="sm" onClick={mergeDuplicates}>
                    <Merge className="w-4 h-4" />
                    Mesclar duplicados
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setStep("upload")}>
                    Trocar arquivo
                  </Button>
                  <Button size="sm" onClick={confirmImport} disabled={selectedCount === 0}>
                    <Check className="w-4 h-4" />
                    Confirmar importação ({selectedCount})
                  </Button>
                </div>
              </Card>

              {headers.length > 0 && (
                <Card className="p-4">
                  <p className="text-sm font-medium text-graphite-300 mb-2">
                    Mapeamento de colunas (ajuste se necessário)
                  </p>
                  <div className="flex flex-wrap gap-2 text-xs text-graphite-500">
                    {Object.entries(columnMapping).map(([field, col]) => (
                      <span
                        key={field}
                        className="px-2 py-1 rounded-lg bg-surface-muted border border-surface-border"
                      >
                        {field} → {col}
                      </span>
                    ))}
                  </div>
                </Card>
              )}

              <Card className="overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-surface-border bg-surface-muted/50">
                        <th className="p-3 text-left w-10" />
                        <th className="p-3 text-left text-graphite-400">Cliente</th>
                        <th className="p-3 text-left text-graphite-400">Unidade</th>
                        <th className="p-3 text-left text-graphite-400">Parcela</th>
                        <th className="p-3 text-left text-graphite-400">Valor</th>
                        <th className="p-3 text-left text-graphite-400">Vencimento</th>
                        <th className="p-3 text-left text-graphite-400">Status</th>
                        <th className="p-3 w-10" />
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((row) => (
                        <tr
                          key={row.rowIndex}
                          className={`border-b border-surface-border/50 ${
                            !row.selected ? "opacity-40" : ""
                          }`}
                        >
                          <td className="p-3">
                            <input
                              type="checkbox"
                              checked={row.selected}
                              onChange={() => toggleRow(row.rowIndex)}
                            />
                          </td>
                          <td className="p-3">
                            {editingRow === row.rowIndex ? (
                              <Input
                                value={row.client_name}
                                onChange={(e) =>
                                  setRows((prev) =>
                                    prev.map((r) =>
                                      r.rowIndex === row.rowIndex
                                        ? { ...r, client_name: e.target.value }
                                        : r
                                    )
                                  )
                                }
                              />
                            ) : (
                              <span className="text-graphite-200">{row.client_name}</span>
                            )}
                          </td>
                          <td className="p-3 text-graphite-400">{row.unit}</td>
                          <td className="p-3 text-graphite-400">#{row.installment_number}</td>
                          <td className="p-3">{formatCurrency(row.installment_amount)}</td>
                          <td className="p-3">{formatDate(row.due_date)}</td>
                          <td className="p-3">
                            <PaymentStatusBadge status={row.status} />
                          </td>
                          <td className="p-3">
                            <button
                              type="button"
                              onClick={() =>
                                setEditingRow(
                                  editingRow === row.rowIndex ? null : row.rowIndex
                                )
                              }
                              className="text-xs text-brand"
                            >
                              Editar
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
