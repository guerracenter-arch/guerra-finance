import { Badge } from "@/components/ui/badge";
import type { DelinquencyLevel, PaymentStatus } from "@/types";

const paymentLabels: Record<PaymentStatus, string> = {
  paid: "Pago",
  pending: "Pendente",
  overdue: "Vencido",
  partial: "Parcial",
  cancelled: "Cancelado",
};

const paymentVariant: Record<
  PaymentStatus,
  "success" | "warning" | "danger" | "default" | "brand"
> = {
  paid: "success",
  pending: "warning",
  overdue: "danger",
  partial: "brand",
  cancelled: "default",
};

const delinquencyLabels: Record<DelinquencyLevel, string> = {
  none: "Em dia",
  low: "Baixo risco",
  medium: "Atenção",
  high: "Alto risco",
  critical: "Crítico",
};

const delinquencyVariant: Record<
  DelinquencyLevel,
  "success" | "warning" | "danger" | "default" | "vip"
> = {
  none: "success",
  low: "default",
  medium: "warning",
  high: "danger",
  critical: "danger",
};

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return <Badge variant={paymentVariant[status]}>{paymentLabels[status]}</Badge>;
}

export function DelinquencyBadge({ level }: { level: DelinquencyLevel }) {
  return <Badge variant={delinquencyVariant[level]}>{delinquencyLabels[level]}</Badge>;
}
