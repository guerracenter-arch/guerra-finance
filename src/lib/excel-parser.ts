import type { ImportRowPreview, PaymentStatus } from "@/types";

const COLUMN_ALIASES: Record<string, string[]> = {
  client_name: ["cliente", "nome", "comprador", "proponente", "nome cliente"],
  cpf_cnpj: ["cpf", "cnpj", "cpf/cnpj", "documento", "cpf cnpj"],
  phone: ["telefone", "celular", "fone", "whatsapp"],
  email: ["email", "e-mail", "mail"],
  project_name: ["empreendimento", "projeto", "obra", "development"],
  unit: ["unidade", "apto", "apartamento", "lote", "torre", "bloco"],
  contract_value: ["valor contrato", "valor total", "contrato", "valor do contrato"],
  installment_number: ["parcela", "nº parcela", "num parcela", "numero parcela", "n parcela"],
  installment_amount: ["valor parcela", "valor da parcela", "prestacao", "prestação"],
  due_date: ["vencimento", "data vencimento", "dt vencimento", "venc"],
  status: ["status", "situacao", "situação", "pagamento"],
  paid_date: ["data pagamento", "dt pagamento", "pago em", "data pago"],
};

function normalizeHeader(h: string): string {
  return h
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function findColumn(headers: string[], field: keyof typeof COLUMN_ALIASES): number {
  const aliases = COLUMN_ALIASES[field];
  for (let i = 0; i < headers.length; i++) {
    const h = normalizeHeader(headers[i]);
    if (aliases.some((a) => h.includes(a) || a.includes(h))) return i;
  }
  return -1;
}

function parseAmount(val: unknown): number {
  if (typeof val === "number") return val;
  const s = String(val ?? "0")
    .replace(/R\$\s?/gi, "")
    .replace(/\./g, "")
    .replace(",", ".");
  return parseFloat(s) || 0;
}

function parseDate(val: unknown): string {
  if (!val) return new Date().toISOString().split("T")[0];
  if (typeof val === "number") {
    const d = new Date((val - 25569) * 86400000);
    return d.toISOString().split("T")[0];
  }
  const s = String(val);
  if (s.includes("/")) {
    const [d, m, y] = s.split("/");
    return `${y.length === 2 ? "20" + y : y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
  }
  return s.split("T")[0];
}

function parseStatus(val: unknown): PaymentStatus {
  const s = String(val ?? "").toLowerCase();
  if (s.includes("pago") || s.includes("quitad") || s.includes("paid")) return "paid";
  if (s.includes("atras") || s.includes("venc") || s.includes("overdue")) return "overdue";
  if (s.includes("parc")) return "partial";
  return "pending";
}

export interface ParseExcelResult {
  rows: ImportRowPreview[];
  headers: string[];
  columnMapping: Record<string, string>;
  projectName: string;
}

export async function parseExcelFile(
  buffer: ArrayBuffer,
  fileName: string,
  customMapping?: Record<string, string>
): Promise<ParseExcelResult> {
  const XLSX = await import("xlsx");
  const workbook = XLSX.read(buffer, { type: "array" });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: "",
    raw: false,
  });

  if (json.length === 0) {
    return { rows: [], headers: [], columnMapping: {}, projectName: inferProjectName(fileName) };
  }

  const headers = Object.keys(json[0]);
  const mapping: Record<string, string> = { ...customMapping };

  for (const field of Object.keys(COLUMN_ALIASES) as (keyof typeof COLUMN_ALIASES)[]) {
    if (!mapping[field]) {
      const idx = findColumn(headers, field);
      if (idx >= 0) mapping[field] = headers[idx];
    }
  }

  const getVal = (row: Record<string, unknown>, field: string) => {
    const col = mapping[field];
    return col ? row[col] : "";
  };

  let projectName = inferProjectName(fileName);
  const projectCol = mapping.project_name;
  if (projectCol && json[0][projectCol]) {
    projectName = String(json[0][projectCol]) || projectName;
  }

  const rows: ImportRowPreview[] = json.map((row, rowIndex) => {
    const client_name = String(getVal(row, "client_name") || "").trim();
    if (!client_name) {
      return null;
    }
    return {
      rowIndex,
      selected: true,
      client_name,
      cpf_cnpj: String(getVal(row, "cpf_cnpj") || "") || undefined,
      phone: String(getVal(row, "phone") || "") || undefined,
      email: String(getVal(row, "email") || "") || undefined,
      project_name: String(getVal(row, "project_name") || projectName),
      unit: String(getVal(row, "unit") || "—"),
      contract_value: parseAmount(getVal(row, "contract_value")),
      installment_number: parseInt(String(getVal(row, "installment_number") || "1"), 10) || 1,
      installment_amount: parseAmount(getVal(row, "installment_amount")),
      due_date: parseDate(getVal(row, "due_date")),
      status: parseStatus(getVal(row, "status")),
      paid_date: getVal(row, "paid_date")
        ? parseDate(getVal(row, "paid_date"))
        : undefined,
      raw: Object.fromEntries(
        Object.entries(row).map(([k, v]) => [k, typeof v === "object" ? String(v) : v])
      ) as Record<string, string | number>,
    };
  }).filter((r): r is ImportRowPreview => r !== null);

  return { rows, headers, columnMapping: mapping, projectName };
}

function inferProjectName(fileName: string): string {
  const base = fileName.replace(/\.(xlsx|xls|csv)$/i, "");
  if (base.toLowerCase().includes("bravani")) return "Bravani Caminho das Árvores";
  return base.replace(/_/g, " ");
}

/** Demo rows when xlsx not available */
export function getDemoImportRows(): ImportRowPreview[] {
  return [
    {
      rowIndex: 0,
      selected: true,
      client_name: "Maria Silva Santos",
      cpf_cnpj: "123.456.789-00",
      phone: "(71) 99876-5432",
      email: "maria.silva@email.com",
      project_name: "Bravani Caminho das Árvores",
      unit: "Torre A - 1204",
      contract_value: 485000,
      installment_number: 25,
      installment_amount: 10104,
      due_date: "2026-05-25",
      status: "pending",
      raw: {},
    },
    {
      rowIndex: 1,
      selected: true,
      client_name: "João Pedro Oliveira",
      cpf_cnpj: "987.654.321-00",
      project_name: "Bravani Caminho das Árvores",
      unit: "Torre B - 0802",
      contract_value: 620000,
      installment_number: 46,
      installment_amount: 10333,
      due_date: "2026-06-10",
      status: "paid",
      paid_date: "2026-05-08",
      raw: {},
    },
    {
      rowIndex: 2,
      selected: true,
      client_name: "Ricardo Almeida Filho",
      cpf_cnpj: "321.654.987-00",
      project_name: "Bravani Caminho das Árvores",
      unit: "Torre B - 2201",
      contract_value: 398000,
      installment_number: 9,
      installment_amount: 9950,
      due_date: "2026-03-10",
      status: "overdue",
      raw: {},
    },
  ];
}
