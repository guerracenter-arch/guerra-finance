import type { BankTransaction } from "@/types";

export interface ParsedBankCredit {
  date: string;
  amount: number;
  description: string;
  payer_name?: string;
  cpf_cnpj?: string;
}

function parseBrazilianAmount(s: string): number {
  const cleaned = s.replace(/R\$\s?/gi, "").replace(/\./g, "").replace(",", ".");
  return Math.abs(parseFloat(cleaned) || 0);
}

export function parseCSV(content: string): ParsedBankCredit[] {
  const lines = content.trim().split(/\r?\n/);
  if (lines.length < 2) return [];

  const sep = lines[0].includes(";") ? ";" : ",";
  const headers = lines[0].split(sep).map((h) => h.toLowerCase().trim());
  const dateIdx = headers.findIndex((h) => h.includes("data") || h.includes("date"));
  const amountIdx = headers.findIndex(
    (h) => h.includes("valor") || h.includes("amount") || h.includes("credito")
  );
  const descIdx = headers.findIndex(
    (h) => h.includes("desc") || h.includes("historico") || h.includes("memo")
  );

  const credits: ParsedBankCredit[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(sep);
    const amount = parseBrazilianAmount(cols[amountIdx] ?? "0");
    if (amount <= 0) continue;
    const desc = cols[descIdx] ?? cols.join(" ");
    credits.push({
      date: normalizeDate(cols[dateIdx] ?? ""),
      amount,
      description: desc,
      payer_name: extractPayer(desc),
    });
  }
  return credits;
}

export function parseOFX(content: string): ParsedBankCredit[] {
  const credits: ParsedBankCredit[] = [];
  const trnRegex =
    /<STMTTRN>[\s\S]*?<TRNAMT>([^<]+)<\/TRNAMT>[\s\S]*?<DTPOSTED>(\d{8})[\s\S]*?<MEMO>([^<]*)<\/MEMO>[\s\S]*?<\/STMTTRN>/gi;
  let m;
  while ((m = trnRegex.exec(content)) !== null) {
    const amount = parseFloat(m[1]);
    if (amount <= 0) continue;
    const dt = m[2];
    const date = `${dt.slice(0, 4)}-${dt.slice(4, 6)}-${dt.slice(6, 8)}`;
    const desc = m[3].trim();
    credits.push({
      date,
      amount,
      description: desc,
      payer_name: extractPayer(desc),
    });
  }
  return credits;
}

export function parsePDFText(text: string): ParsedBankCredit[] {
  const credits: ParsedBankCredit[] = [];
  const lines = text.split("\n");
  for (const line of lines) {
    const amountMatch = line.match(/R\$\s*([\d.,]+)/i);
    if (!amountMatch) continue;
    const amount = parseBrazilianAmount(amountMatch[1]);
    if (amount < 10) continue;
    const dateMatch = line.match(/(\d{2}\/\d{2}\/\d{4})/);
    credits.push({
      date: dateMatch ? normalizeDate(dateMatch[1]) : new Date().toISOString().split("T")[0],
      amount,
      description: line.trim(),
      payer_name: extractPayer(line),
    });
  }
  return credits.slice(0, 50);
}

function normalizeDate(s: string): string {
  if (s.includes("/")) {
    const [d, m, y] = s.split("/");
    return `${y.length === 2 ? "20" + y : y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
  }
  return s.split("T")[0] || new Date().toISOString().split("T")[0];
}

function extractPayer(desc: string): string | undefined {
  const pix = desc.match(/PIX[^-]*-\s*([A-ZÀ-Ú\s]+)/i);
  if (pix) return pix[1].trim();
  const ted = desc.match(/TED\s*-\s*([A-ZÀ-Ú\s]+)/i);
  if (ted) return ted[1].trim();
  return undefined;
}

export function toBankTransactions(
  credits: ParsedBankCredit[],
  source: BankTransaction["source"]
): BankTransaction[] {
  return credits.map((c, i) => ({
    id: `bank-import-${Date.now()}-${i}`,
    date: c.date,
    amount: c.amount,
    description: c.description,
    payer_name: c.payer_name,
    cpf_cnpj: c.cpf_cnpj,
    source,
    status: "unmatched" as const,
    created_at: new Date().toISOString(),
  }));
}
