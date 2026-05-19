export type PaymentStatus = "paid" | "pending" | "overdue" | "partial" | "cancelled";

export type DelinquencyLevel = "none" | "low" | "medium" | "high" | "critical";

export type ReconciliationStatus =
  | "matched"
  | "auto_matched"
  | "manual_matched"
  | "unmatched"
  | "pending_review";

export interface Project {
  id: string;
  name: string;
  developer?: string;
  total_units: number;
  total_contract_value: number;
  created_at: string;
}

export interface Client {
  id: string;
  project_id: string;
  name: string;
  cpf_cnpj?: string;
  email?: string;
  phone?: string;
  unit: string;
  contract_value: number;
  total_paid: number;
  pending_balance: number;
  overdue_balance: number;
  delinquency_level: DelinquencyLevel;
  next_due_date?: string;
  installments_count: number;
  paid_count: number;
  overdue_count: number;
  created_at: string;
}

export interface Installment {
  id: string;
  client_id: string;
  project_id: string;
  number: number;
  amount: number;
  due_date: string;
  paid_date?: string;
  status: PaymentStatus;
  reconciliation_status?: ReconciliationStatus;
  bank_transaction_id?: string;
  match_confidence?: number;
}

export interface BankTransaction {
  id: string;
  date: string;
  amount: number;
  description: string;
  payer_name?: string;
  cpf_cnpj?: string;
  source: "pdf" | "csv" | "ofx" | "manual";
  status: ReconciliationStatus;
  matched_installment_id?: string;
  matched_client_id?: string;
  match_confidence?: number;
  created_at: string;
}

export interface UnidentifiedRevenue {
  id: string;
  bank_transaction_id: string;
  amount: number;
  date: string;
  description: string;
  payer_name?: string;
  created_at: string;
}

export interface MatchingRule {
  id: string;
  payer_pattern: string;
  cpf_cnpj?: string;
  client_id: string;
  unit?: string;
  created_at: string;
}

export interface ReconciliationRecord {
  id: string;
  bank_transaction_id: string;
  installment_id: string;
  client_id: string;
  method: "auto" | "manual" | "rule";
  confidence: number;
  created_at: string;
}

/** Parsed row before import confirmation */
export interface ImportRowPreview {
  rowIndex: number;
  selected: boolean;
  client_name: string;
  cpf_cnpj?: string;
  phone?: string;
  email?: string;
  project_name: string;
  unit: string;
  contract_value: number;
  installment_number: number;
  installment_amount: number;
  due_date: string;
  status: PaymentStatus;
  paid_date?: string;
  raw: Record<string, string | number>;
}

export interface ImportSession {
  id: string;
  fileName: string;
  projectName: string;
  rows: ImportRowPreview[];
  columnMapping: Record<string, string>;
  createdAt: string;
}

export interface DashboardMetrics {
  totalReceived: number;
  totalPending: number;
  overdueAmount: number;
  delinquencyRate: number;
  reconciliationAccuracy: number;
  unidentifiedVolume: number;
  activeClients: number;
  activeProjects: number;
  monthlyReceived: number;
  forecastNext30: number;
}

export interface AgingBucket {
  label: string;
  amount: number;
  count: number;
}

export interface ChartPoint {
  month: string;
  received: number;
  pending: number;
  forecast: number;
}

export interface DelinquencyByProject {
  project: string;
  overdue: number;
  rate: number;
  clients_at_risk: number;
}
