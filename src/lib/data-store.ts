"use client";

import {
  DEMO_CLIENTS,
  DEMO_INSTALLMENTS,
  DEMO_PROJECTS,
  DEMO_BANK_TX,
  DEMO_UNIDENTIFIED,
  DEMO_RECONCILIATIONS,
  DEMO_RULES,
} from "@/lib/mock-data";
import type {
  BankTransaction,
  Client,
  Installment,
  MatchingRule,
  Project,
  ReconciliationRecord,
  UnidentifiedRevenue,
} from "@/types";

const KEYS = {
  projects: "gf_projects",
  clients: "gf_clients",
  installments: "gf_installments",
  bank: "gf_bank",
  unidentified: "gf_unidentified",
  reconciliations: "gf_reconciliations",
  rules: "gf_rules",
  initialized: "gf_initialized",
};

function load<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
  } catch {
    /* ignore */
  }
  return fallback;
}

function save<T>(key: string, data: T) {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(data));
}

export function initializeStore() {
  if (typeof window === "undefined") return;
  if (localStorage.getItem(KEYS.initialized)) return;
  save(KEYS.projects, DEMO_PROJECTS);
  save(KEYS.clients, DEMO_CLIENTS);
  save(KEYS.installments, DEMO_INSTALLMENTS);
  save(KEYS.bank, DEMO_BANK_TX);
  save(KEYS.unidentified, DEMO_UNIDENTIFIED);
  save(KEYS.reconciliations, DEMO_RECONCILIATIONS);
  save(KEYS.rules, DEMO_RULES);
  localStorage.setItem(KEYS.initialized, "true");
}

export function getProjects(): Project[] {
  initializeStore();
  return load(KEYS.projects, DEMO_PROJECTS);
}

export function getClients(): Client[] {
  initializeStore();
  return load(KEYS.clients, DEMO_CLIENTS);
}

export function getInstallments(): Installment[] {
  initializeStore();
  return load(KEYS.installments, DEMO_INSTALLMENTS);
}

export function getBankTransactions(): BankTransaction[] {
  initializeStore();
  return load(KEYS.bank, DEMO_BANK_TX);
}

export function getUnidentified(): UnidentifiedRevenue[] {
  initializeStore();
  return load(KEYS.unidentified, DEMO_UNIDENTIFIED);
}

export function getReconciliations(): ReconciliationRecord[] {
  initializeStore();
  return load(KEYS.reconciliations, DEMO_RECONCILIATIONS);
}

export function getMatchingRules(): MatchingRule[] {
  initializeStore();
  return load(KEYS.rules, DEMO_RULES);
}

export function setProjects(data: Project[]) {
  save(KEYS.projects, data);
}

export function setClients(data: Client[]) {
  save(KEYS.clients, data);
}

export function setInstallments(data: Installment[]) {
  save(KEYS.installments, data);
}

export function setBankTransactions(data: BankTransaction[]) {
  save(KEYS.bank, data);
}

export function setUnidentified(data: UnidentifiedRevenue[]) {
  save(KEYS.unidentified, data);
}

export function setReconciliations(data: ReconciliationRecord[]) {
  save(KEYS.reconciliations, data);
}

export function setMatchingRules(data: MatchingRule[]) {
  save(KEYS.rules, data);
}

export function getClientById(id: string): Client | undefined {
  return getClients().find((c) => c.id === id);
}

export function getInstallmentsByClient(clientId: string): Installment[] {
  return getInstallments().filter((i) => i.client_id === clientId);
}

export function computeDashboardMetrics() {
  const clients = getClients();
  const installments = getInstallments();
  const bank = getBankTransactions();
  const unidentified = getUnidentified();

  const totalReceived = clients.reduce((s, c) => s + c.total_paid, 0);
  const totalPending = clients.reduce((s, c) => s + c.pending_balance, 0);
  const overdueAmount = clients.reduce((s, c) => s + c.overdue_balance, 0);
  const totalContract = clients.reduce((s, c) => s + c.contract_value, 0);
  const delinquencyRate =
    totalContract > 0 ? (overdueAmount / totalContract) * 100 : 0;

  const matched = bank.filter(
    (t) => t.status === "auto_matched" || t.status === "matched" || t.status === "manual_matched"
  ).length;
  const reconciliationAccuracy =
    bank.length > 0 ? (matched / bank.length) * 100 : 94.2;

  const paidThisMonth = installments.filter((i) => {
    if (!i.paid_date) return false;
    const d = new Date(i.paid_date);
    const now = new Date();
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  const monthlyReceived = paidThisMonth.reduce((s, i) => s + i.amount, 0);

  const pendingNext30 = installments
    .filter((i) => i.status === "pending")
    .slice(0, 12)
    .reduce((s, i) => s + i.amount, 0);

  return {
    totalReceived,
    totalPending,
    overdueAmount,
    delinquencyRate,
    reconciliationAccuracy,
    unidentifiedVolume: unidentified.reduce((s, u) => s + u.amount, 0),
    activeClients: clients.length,
    activeProjects: getProjects().length,
    monthlyReceived,
    forecastNext30: pendingNext30,
  };
}

export function getAgingBuckets() {
  const installments = getInstallments().filter((i) => i.status === "overdue");
  const now = new Date();
  const buckets = [
    { label: "1-30 dias", amount: 0, count: 0 },
    { label: "31-60 dias", amount: 0, count: 0 },
    { label: "61-90 dias", amount: 0, count: 0 },
    { label: "90+ dias", amount: 0, count: 0 },
  ];
  for (const inst of installments) {
    const days = Math.floor(
      (now.getTime() - new Date(inst.due_date).getTime()) / 86400000
    );
    const idx = days <= 30 ? 0 : days <= 60 ? 1 : days <= 90 ? 2 : 3;
    buckets[idx].amount += inst.amount;
    buckets[idx].count += 1;
  }
  return buckets;
}
