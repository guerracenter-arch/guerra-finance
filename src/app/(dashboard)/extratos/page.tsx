"use client";

import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  getBankTransactions,
  getClients,
  getInstallments,
  getMatchingRules,
  getReconciliations,
  getUnidentified,
  setBankTransactions,
  setClients,
  setInstallments,
  setReconciliations,
  setUnidentified,
  initializeStore,
} from "@/lib/data-store";
import {
  parseCSV,
  parseOFX,
  parsePDFText,
  toBankTransactions,
} from "@/lib/bank-parser";
import {
  applyInstallmentPayment,
  recalcClientBalances,
  runReconciliation,
} from "@/lib/reconciliation";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { BankTransaction } from "@/types";
import { Loader2, Upload } from "lucide-react";
import { useEffect, useState } from "react";

export default function ExtratosPage() {
  const [transactions, setTransactions] = useState<BankTransaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [lastResult, setLastResult] = useState<string | null>(null);

  useEffect(() => {
    initializeStore();
    setTransactions(getBankTransactions());
  }, []);

  async function handleFile(file: File) {
    setLoading(true);
    setLastResult(null);
    try {
      let credits: ReturnType<typeof parseCSV> = [];
      const ext = file.name.split(".").pop()?.toLowerCase();

      if (ext === "csv") {
        credits = parseCSV(await file.text());
      } else if (ext === "ofx") {
        credits = parseOFX(await file.text());
      } else if (ext === "pdf") {
        const res = await fetch("/api/bank/parse-pdf", {
          method: "POST",
          body: await file.arrayBuffer(),
        });
        const data = await res.json();
        credits = data.credits || [];
      }

      const source = ext === "ofx" ? "ofx" : ext === "csv" ? "csv" : "pdf";
      const newTx = toBankTransactions(credits, source);
      const allTx = [...getBankTransactions(), ...newTx];

      const result = runReconciliation(
        allTx,
        getInstallments(),
        getClients(),
        getMatchingRules(),
        getReconciliations()
      );

      let installments = getInstallments();
      for (const tx of result.transactions) {
        if (tx.status === "auto_matched" && tx.matched_installment_id) {
          installments = applyInstallmentPayment(
            installments,
            tx.matched_installment_id,
            tx.date
          );
        }
      }
      const clients = recalcClientBalances(getClients(), installments);

      setBankTransactions(result.transactions);
      setInstallments(installments);
      setClients(clients);
      setReconciliations(result.reconciliations);
      setUnidentified([
        ...getUnidentified(),
        ...result.unidentified.filter(
          (u) => !getUnidentified().some((x) => x.bank_transaction_id === u.bank_transaction_id)
        ),
      ]);

      setTransactions(result.transactions);
      setLastResult(
        `${newTx.length} créditos importados · ${result.autoSettled} baixas automáticas · ${result.unidentified.length} não identificados`
      );
    } catch {
      setLastResult("Erro ao processar arquivo. Tente CSV ou OFX.");
    } finally {
      setLoading(false);
    }
  }

  const statusLabel: Record<string, string> = {
    auto_matched: "Conciliado auto",
    matched: "Conciliado",
    manual_matched: "Manual",
    unmatched: "Não identificado",
    pending_review: "Revisar",
  };

  return (
    <>
      <Header
        title="Extratos Bancários"
        subtitle="PDF, CSV ou OFX — conciliação automática com parcelas"
      />
      <div className="p-4 lg:p-8 space-y-6">
        <Card className="p-8 border-dashed text-center">
          {loading ? (
            <Loader2 className="w-10 h-10 animate-spin text-brand mx-auto mb-4" />
          ) : (
            <Upload className="w-10 h-10 text-brand mx-auto mb-4" />
          )}
          <h3 className="text-lg font-medium text-graphite-200">
            Upload de extrato bancário
          </h3>
          <p className="text-sm text-graphite-500 mt-2">
            Créditos são confrontados com nome, valor, CPF/CNPJ e vencimento das parcelas
          </p>
          <label className="inline-block mt-4 cursor-pointer">
            <input
              type="file"
              accept=".pdf,.csv,.ofx"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
              }}
            />
            <span>
              <Button type="button" disabled={loading}>
                Selecionar extrato
              </Button>
            </span>
          </label>
          {lastResult && (
            <p className="text-sm text-brand mt-4">{lastResult}</p>
          )}
        </Card>

        <Card className="overflow-hidden">
          <div className="p-4 border-b border-surface-border">
            <h3 className="font-semibold text-graphite-100">Movimentações</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-surface-muted/50">
                  <th className="p-3 text-left text-graphite-400">Data</th>
                  <th className="p-3 text-left text-graphite-400">Descrição</th>
                  <th className="p-3 text-left text-graphite-400">Valor</th>
                  <th className="p-3 text-left text-graphite-400">Status</th>
                  <th className="p-3 text-left text-graphite-400">Confiança</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => (
                  <tr key={tx.id} className="border-b border-surface-border/50">
                    <td className="p-3">{formatDate(tx.date)}</td>
                    <td className="p-3 max-w-xs truncate">{tx.description}</td>
                    <td className="p-3 text-emerald-400">{formatCurrency(tx.amount)}</td>
                    <td className="p-3">
                      <Badge
                        variant={
                          tx.status === "auto_matched"
                            ? "success"
                            : tx.status === "unmatched"
                              ? "warning"
                              : "default"
                        }
                      >
                        {statusLabel[tx.status] || tx.status}
                      </Badge>
                    </td>
                    <td className="p-3 text-graphite-500">
                      {tx.match_confidence
                        ? `${(tx.match_confidence * 100).toFixed(0)}%`
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </>
  );
}
