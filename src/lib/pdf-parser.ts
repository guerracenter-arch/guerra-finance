import type { ExtractedRevenue, TransactionCategory } from "@/types";

const AMOUNT_PATTERNS = [
  /R\$\s*([\d.,]+)/gi,
  /valor[:\s]+R?\$?\s*([\d.,]+)/gi,
  /total[:\s]+R?\$?\s*([\d.,]+)/gi,
];

const DATE_PATTERNS = [
  /(\d{2}\/\d{2}\/\d{4})/g,
  /(\d{2}-\d{2}-\d{4})/g,
  /(\d{4}-\d{2}-\d{2})/g,
];

const PAYER_PATTERNS = [
  /(?:pagador|cliente|empresa|beneficiário)[:\s]+([^\n]+)/gi,
  /(?:de|from)[:\s]+([A-Z][^\n]+)/gi,
];

function parseBrazilianAmount(raw: string): number {
  const cleaned = raw.replace(/\./g, "").replace(",", ".");
  return parseFloat(cleaned) || 0;
}

function detectCategory(text: string): TransactionCategory {
  const lower = text.toLowerCase();
  if (lower.includes("assinatura") || lower.includes("mensalidade"))
    return "subscription";
  if (lower.includes("consultoria")) return "consulting";
  if (lower.includes("produto") || lower.includes("nf-e")) return "product";
  if (lower.includes("serviço") || lower.includes("fee")) return "service";
  return "other";
}

function detectRecurring(text: string): boolean {
  const lower = text.toLowerCase();
  return (
    lower.includes("recorrente") ||
    lower.includes("mensal") ||
    lower.includes("assinatura") ||
    lower.includes("mrr")
  );
}

export function extractRevenuesFromText(text: string): ExtractedRevenue[] {
  const revenues: ExtractedRevenue[] = [];
  const lines = text.split("\n").filter((l) => l.trim());

  for (const line of lines) {
    for (const pattern of AMOUNT_PATTERNS) {
      const matches = [...line.matchAll(new RegExp(pattern.source, pattern.flags))];
      for (const match of matches) {
        const amount = parseBrazilianAmount(match[1]);
        if (amount < 10) continue;

        let payer = "Não identificado";
        for (const payerPattern of PAYER_PATTERNS) {
          const payerMatch = line.match(new RegExp(payerPattern.source, payerPattern.flags));
          if (payerMatch?.[1]) {
            payer = payerMatch[1].trim().slice(0, 80);
            break;
          }
        }

        let date = new Date().toISOString().split("T")[0];
        for (const datePattern of DATE_PATTERNS) {
          const dateMatch = line.match(datePattern);
          if (dateMatch) {
            const raw = dateMatch[1];
            if (raw.includes("/")) {
              const [d, m, y] = raw.split("/");
              date = `${y}-${m}-${d}`;
            } else {
              date = raw;
            }
            break;
          }
        }

        revenues.push({
          amount,
          payer,
          category: detectCategory(line + " " + text.slice(0, 500)),
          date,
          is_recurring: detectRecurring(line),
          confidence: payer !== "Não identificado" ? 0.85 : 0.65,
        });
      }
    }
  }

  const unique = revenues.filter(
    (r, i, arr) =>
      arr.findIndex(
        (x) => x.amount === r.amount && x.payer === r.payer && x.date === r.date
      ) === i
  );

  return unique.slice(0, 20);
}

export function generateDocumentSummary(
  text: string,
  revenues: ExtractedRevenue[]
): string {
  if (revenues.length === 0) {
    return "Nenhuma receita identificada automaticamente. Revise o documento manualmente.";
  }
  const total = revenues.reduce((s, r) => s + r.amount, 0);
  const recurring = revenues.filter((r) => r.is_recurring).length;
  return `${revenues.length} receita(s) detectada(s) totalizando ${new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(total)}${recurring > 0 ? ` (${recurring} recorrente(s))` : ""}.`;
}
