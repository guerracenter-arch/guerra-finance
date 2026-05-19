import type {
  BankTransaction,
  ChartPoint,
  Client,
  DelinquencyByProject,
  Installment,
  MatchingRule,
  Project,
  ReconciliationRecord,
  UnidentifiedRevenue,
} from "@/types";

export const DEMO_PROJECT: Project = {
  id: "proj-bravani",
  name: "Bravani Caminho das Árvores",
  developer: "Bravani Empreendimentos",
  total_units: 48,
  total_contract_value: 28400000,
  created_at: "2025-03-01",
};

export const DEMO_PROJECTS: Project[] = [DEMO_PROJECT];

export const DEMO_CLIENTS: Client[] = [
  {
    id: "cli-001",
    project_id: "proj-bravani",
    name: "Maria Silva Santos",
    cpf_cnpj: "123.456.789-00",
    email: "maria.silva@email.com",
    phone: "(71) 99876-5432",
    unit: "Torre A - 1204",
    contract_value: 485000,
    total_paid: 242500,
    pending_balance: 242500,
    overdue_balance: 48500,
    delinquency_level: "medium",
    next_due_date: "2026-05-25",
    installments_count: 48,
    paid_count: 24,
    overdue_count: 2,
    created_at: "2024-06-15",
  },
  {
    id: "cli-002",
    project_id: "proj-bravani",
    name: "João Pedro Oliveira",
    cpf_cnpj: "987.654.321-00",
    phone: "(71) 99123-4567",
    unit: "Torre B - 0802",
    contract_value: 620000,
    total_paid: 465000,
    pending_balance: 155000,
    overdue_balance: 0,
    delinquency_level: "none",
    next_due_date: "2026-06-10",
    installments_count: 60,
    paid_count: 45,
    overdue_count: 0,
    created_at: "2024-07-20",
  },
  {
    id: "cli-003",
    project_id: "proj-bravani",
    name: "Construtora Horizonte Ltda",
    cpf_cnpj: "12.345.678/0001-90",
    email: "financeiro@horizonte.com.br",
    unit: "Torre C - Loja 03",
    contract_value: 890000,
    total_paid: 534000,
    pending_balance: 356000,
    overdue_balance: 89000,
    delinquency_level: "high",
    next_due_date: "2026-04-15",
    installments_count: 36,
    paid_count: 18,
    overdue_count: 3,
    created_at: "2024-05-10",
  },
  {
    id: "cli-004",
    project_id: "proj-bravani",
    name: "Ana Carolina Mendes",
    cpf_cnpj: "456.789.123-00",
    phone: "(71) 98765-1234",
    unit: "Torre A - 1501",
    contract_value: 512000,
    total_paid: 358400,
    pending_balance: 153600,
    overdue_balance: 0,
    delinquency_level: "low",
    next_due_date: "2026-05-30",
    installments_count: 48,
    paid_count: 35,
    overdue_count: 0,
    created_at: "2024-08-01",
  },
  {
    id: "cli-005",
    project_id: "proj-bravani",
    name: "Ricardo Almeida Filho",
    cpf_cnpj: "321.654.987-00",
    unit: "Torre B - 2201",
    contract_value: 398000,
    total_paid: 79600,
    pending_balance: 318400,
    overdue_balance: 79600,
    delinquency_level: "critical",
    next_due_date: "2026-03-10",
    installments_count: 40,
    paid_count: 8,
    overdue_count: 5,
    created_at: "2024-11-15",
  },
];

function genInstallments(): Installment[] {
  const list: Installment[] = [];
  for (const client of DEMO_CLIENTS) {
    const monthly = client.contract_value / client.installments_count;
    for (let n = 1; n <= Math.min(client.installments_count, 6); n++) {
      const due = new Date(2026, 4 - n, 10);
      const isPaid = n <= client.paid_count % 6;
      const isOverdue = !isPaid && due < new Date();
      list.push({
        id: `inst-${client.id}-${n}`,
        client_id: client.id,
        project_id: client.project_id,
        number: n,
        amount: Math.round(monthly),
        due_date: due.toISOString().split("T")[0],
        paid_date: isPaid ? due.toISOString().split("T")[0] : undefined,
        status: isPaid ? "paid" : isOverdue ? "overdue" : "pending",
        reconciliation_status: isPaid ? "auto_matched" : undefined,
        match_confidence: isPaid ? 0.92 : undefined,
      });
    }
  }
  return list;
}

export const DEMO_INSTALLMENTS = genInstallments();

export const DEMO_BANK_TX: BankTransaction[] = [
  {
    id: "bank-001",
    date: "2026-05-10",
    amount: 10104,
    description: "PIX RECEBIDO - MARIA SILVA SANTOS",
    payer_name: "Maria Silva Santos",
    cpf_cnpj: "123.456.789-00",
    source: "ofx",
    status: "auto_matched",
    matched_installment_id: "inst-cli-001-1",
    matched_client_id: "cli-001",
    match_confidence: 0.96,
    created_at: "2026-05-10T14:00:00Z",
  },
  {
    id: "bank-002",
    date: "2026-05-08",
    amount: 10333,
    description: "TED - JOAO PEDRO OLIVEIRA",
    payer_name: "João Pedro Oliveira",
    source: "csv",
    status: "auto_matched",
    matched_installment_id: "inst-cli-002-1",
    matched_client_id: "cli-002",
    match_confidence: 0.94,
    created_at: "2026-05-08T11:00:00Z",
  },
  {
    id: "bank-003",
    date: "2026-05-12",
    amount: 24722,
    description: "DEP IDENTIFICADO - HORIZONTE",
    payer_name: "Construtora Horizonte Ltda",
    source: "pdf",
    status: "pending_review",
    match_confidence: 0.72,
    created_at: "2026-05-12T09:00:00Z",
  },
  {
    id: "bank-004",
    date: "2026-05-14",
    amount: 18500,
    description: "PIX - PAGADOR NAO IDENTIFICADO",
    source: "csv",
    status: "unmatched",
    created_at: "2026-05-14T16:00:00Z",
  },
];

export const DEMO_UNIDENTIFIED: UnidentifiedRevenue[] = [
  {
    id: "unid-001",
    bank_transaction_id: "bank-004",
    amount: 18500,
    date: "2026-05-14",
    description: "PIX - PAGADOR NAO IDENTIFICADO",
    created_at: "2026-05-14T16:00:00Z",
  },
];

export const DEMO_RECONCILIATIONS: ReconciliationRecord[] = [
  {
    id: "rec-001",
    bank_transaction_id: "bank-001",
    installment_id: "inst-cli-001-1",
    client_id: "cli-001",
    method: "auto",
    confidence: 0.96,
    created_at: "2026-05-10T14:05:00Z",
  },
  {
    id: "rec-002",
    bank_transaction_id: "bank-002",
    installment_id: "inst-cli-002-1",
    client_id: "cli-002",
    method: "auto",
    confidence: 0.94,
    created_at: "2026-05-08T11:05:00Z",
  },
];

export const DEMO_RULES: MatchingRule[] = [];

export const DEMO_CHART: ChartPoint[] = [
  { month: "Dez", received: 420000, pending: 890000, forecast: 450000 },
  { month: "Jan", received: 385000, pending: 920000, forecast: 410000 },
  { month: "Fev", received: 412000, pending: 880000, forecast: 430000 },
  { month: "Mar", received: 398000, pending: 910000, forecast: 420000 },
  { month: "Abr", received: 445000, pending: 850000, forecast: 460000 },
  { month: "Mai", received: 468000, pending: 820000, forecast: 480000 },
];

export const DEMO_DELINQUENCY_BY_PROJECT: DelinquencyByProject[] = [
  {
    project: "Bravani Caminho das Árvores",
    overdue: 317100,
    rate: 8.4,
    clients_at_risk: 3,
  },
];
export const DEMO_USER = {
  id: "demo-user",
  name: "Rafael Guerra",
  email: "rafael@guerrafinance.com",
  role: "admin",
  avatar: "RG",
};