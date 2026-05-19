import type {
  BankTransaction,
  Client,
  Installment,
  MatchingRule,
  ReconciliationRecord,
  UnidentifiedRevenue,
} from "@/types";

const AUTO_MATCH_THRESHOLD = 0.88;

interface MatchCandidate {
  installment: Installment;
  client: Client;
  confidence: number;
  reasons: string[];
}

function normalizeStr(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");
}

function daysBetween(a: string, b: string) {
  return Math.abs(
    (new Date(a).getTime() - new Date(b).getTime()) / 86400000
  );
}

export function findMatchCandidates(
  tx: BankTransaction,
  installments: Installment[],
  clients: Client[],
  rules: MatchingRule[]
): MatchCandidate[] {
  const candidates: MatchCandidate[] = [];

  for (const rule of rules) {
    if (
      tx.payer_name &&
      normalizeStr(tx.payer_name).includes(normalizeStr(rule.payer_pattern))
    ) {
      const client = clients.find((c) => c.id === rule.client_id);
      if (client) {
        const inst = installments.find(
          (i) =>
            i.client_id === client.id &&
            (i.status === "pending" || i.status === "overdue")
        );
        if (inst) {
          candidates.push({
            installment: inst,
            client,
            confidence: 0.95,
            reasons: ["Regra de conciliação salva"],
          });
        }
      }
    }
  }

  for (const inst of installments) {
    if (inst.status === "paid") continue;
    const client = clients.find((c) => c.id === inst.client_id);
    if (!client) continue;

    let confidence = 0;
    const reasons: string[] = [];

    const amountDiff = Math.abs(tx.amount - inst.amount) / inst.amount;
    if (amountDiff < 0.02) {
      confidence += 0.45;
      reasons.push("Valor compatível");
    } else if (amountDiff < 0.05) {
      confidence += 0.25;
      reasons.push("Valor aproximado");
    }

    if (tx.payer_name && normalizeStr(tx.payer_name).includes(normalizeStr(client.name).slice(0, 8))) {
      confidence += 0.3;
      reasons.push("Nome do pagador");
    }

    if (tx.cpf_cnpj && client.cpf_cnpj && tx.cpf_cnpj.replace(/\D/g, "") === client.cpf_cnpj.replace(/\D/g, "")) {
      confidence += 0.35;
      reasons.push("CPF/CNPJ");
    }

    const dayDiff = daysBetween(tx.date, inst.due_date);
    if (dayDiff <= 5) {
      confidence += 0.2;
      reasons.push("Vencimento próximo");
    } else if (dayDiff <= 15) {
      confidence += 0.1;
    }

    if (confidence > 0.3) {
      candidates.push({ installment: inst, client, confidence: Math.min(confidence, 1), reasons });
    }
  }

  return candidates.sort((a, b) => b.confidence - a.confidence);
}

export interface ReconciliationResult {
  transactions: BankTransaction[];
  reconciliations: ReconciliationRecord[];
  unidentified: UnidentifiedRevenue[];
  autoSettled: number;
}

export function runReconciliation(
  transactions: BankTransaction[],
  installments: Installment[],
  clients: Client[],
  rules: MatchingRule[],
  existingReconciliations: ReconciliationRecord[]
): ReconciliationResult {
  const updatedTx = [...transactions];
  const newReconciliations = [...existingReconciliations];
  const unidentified: UnidentifiedRevenue[] = [];
  let autoSettled = 0;

  for (let i = 0; i < updatedTx.length; i++) {
    const tx = updatedTx[i];
    if (tx.status === "auto_matched" || tx.status === "manual_matched") continue;

    const candidates = findMatchCandidates(tx, installments, clients, rules);
    const best = candidates[0];

    if (best && best.confidence >= AUTO_MATCH_THRESHOLD) {
      updatedTx[i] = {
        ...tx,
        status: "auto_matched",
        matched_installment_id: best.installment.id,
        matched_client_id: best.client.id,
        match_confidence: best.confidence,
      };
      newReconciliations.push({
        id: `rec-${Date.now()}-${i}`,
        bank_transaction_id: tx.id,
        installment_id: best.installment.id,
        client_id: best.client.id,
        method: "auto",
        confidence: best.confidence,
        created_at: new Date().toISOString(),
      });
      autoSettled++;
    } else if (!best || best.confidence < 0.5) {
      updatedTx[i] = { ...tx, status: "unmatched" };
      unidentified.push({
        id: `unid-${tx.id}`,
        bank_transaction_id: tx.id,
        amount: tx.amount,
        date: tx.date,
        description: tx.description,
        payer_name: tx.payer_name,
        created_at: new Date().toISOString(),
      });
    } else {
      updatedTx[i] = { ...tx, status: "pending_review", match_confidence: best.confidence };
    }
  }

  return {
    transactions: updatedTx,
    reconciliations: newReconciliations,
    unidentified,
    autoSettled,
  };
}

export function applyInstallmentPayment(
  installments: Installment[],
  installmentId: string,
  paidDate: string
): Installment[] {
  return installments.map((i) =>
    i.id === installmentId
      ? {
          ...i,
          status: "paid" as const,
          paid_date: paidDate,
          reconciliation_status: "manual_matched" as const,
        }
      : i
  );
}

export function recalcClientBalances(
  clients: Client[],
  installments: Installment[]
): Client[] {
  return clients.map((client) => {
    const clientInst = installments.filter((i) => i.client_id === client.id);
    const total_paid = clientInst
      .filter((i) => i.status === "paid")
      .reduce((s, i) => s + i.amount, 0);
    const overdue_balance = clientInst
      .filter((i) => i.status === "overdue")
      .reduce((s, i) => s + i.amount, 0);
    const pending_balance = clientInst
      .filter((i) => i.status === "pending" || i.status === "overdue")
      .reduce((s, i) => s + i.amount, 0);
    const overdue_count = clientInst.filter((i) => i.status === "overdue").length;
    const paid_count = clientInst.filter((i) => i.status === "paid").length;
    const next = clientInst
      .filter((i) => i.status === "pending")
      .sort((a, b) => a.due_date.localeCompare(b.due_date))[0];

    let delinquency_level = client.delinquency_level;
    if (overdue_count >= 5) delinquency_level = "critical";
    else if (overdue_count >= 3) delinquency_level = "high";
    else if (overdue_count >= 1) delinquency_level = "medium";
    else if (overdue_balance > 0) delinquency_level = "low";
    else delinquency_level = "none";

    return {
      ...client,
      total_paid,
      pending_balance,
      overdue_balance,
      overdue_count,
      paid_count,
      next_due_date: next?.due_date,
      delinquency_level,
    };
  });
}
