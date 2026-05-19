/**
 * Asaas API client - future-ready billing integration
 * Docs: https://docs.asaas.com/reference
 */

export interface AsaasCustomer {
  id: string;
  name: string;
  email: string;
  cpfCnpj?: string;
}

export interface AsaasPayment {
  id: string;
  customer: string;
  value: number;
  dueDate: string;
  status: "PENDING" | "RECEIVED" | "OVERDUE" | "CANCELLED";
  billingType: "BOLETO" | "PIX" | "CREDIT_CARD";
  bankSlipUrl?: string;
  invoiceUrl?: string;
}

export interface CreateBoletoPayload {
  customerId: string;
  value: number;
  dueDate: string;
  description: string;
}

class AsaasClient {
  private baseUrl: string;
  private apiKey: string;

  constructor() {
    this.baseUrl =
      process.env.ASAAS_API_URL || "https://sandbox.asaas.com/api/v3";
    this.apiKey = process.env.ASAAS_API_KEY || "";
  }

  get isConfigured(): boolean {
    return Boolean(this.apiKey && !this.apiKey.startsWith("your"));
  }

  private async request<T>(
    path: string,
    options: RequestInit = {}
  ): Promise<T> {
    if (!this.isConfigured) {
      throw new Error("Asaas API key not configured");
    }

    const res = await fetch(`${this.baseUrl}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        access_token: this.apiKey,
        ...options.headers,
      },
    });

    if (!res.ok) {
      const err = await res.text();
      throw new Error(`Asaas API error: ${res.status} - ${err}`);
    }

    return res.json() as Promise<T>;
  }

  async createCustomer(data: {
    name: string;
    email: string;
    cpfCnpj?: string;
  }): Promise<AsaasCustomer> {
    return this.request<AsaasCustomer>("/customers", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async createBoleto(payload: CreateBoletoPayload): Promise<AsaasPayment> {
    return this.request<AsaasPayment>("/payments", {
      method: "POST",
      body: JSON.stringify({
        customer: payload.customerId,
        billingType: "BOLETO",
        value: payload.value,
        dueDate: payload.dueDate,
        description: payload.description,
      }),
    });
  }

  async getPayment(id: string): Promise<AsaasPayment> {
    return this.request<AsaasPayment>(`/payments/${id}`);
  }

  async listPayments(customerId: string): Promise<{ data: AsaasPayment[] }> {
    return this.request<{ data: AsaasPayment[] }>(
      `/payments?customer=${customerId}`
    );
  }
}

export const asaas = new AsaasClient();

export function mapAsaasStatus(
  status: AsaasPayment["status"]
): "pending" | "paid" | "overdue" | "cancelled" {
  const map: Record<AsaasPayment["status"], "pending" | "paid" | "overdue" | "cancelled"> = {
    PENDING: "pending",
    RECEIVED: "paid",
    OVERDUE: "overdue",
    CANCELLED: "cancelled",
  };
  return map[status];
}
