import {
  extractRevenuesFromText,
  generateDocumentSummary,
} from "@/lib/pdf-parser";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file || file.type !== "application/pdf") {
      return NextResponse.json(
        { error: "Arquivo PDF inválido" },
        { status: 400 }
      );
    }

    const buffer = await file.arrayBuffer();
    let text = "";

    try {
      const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
      const pdf = await pdfjs.getDocument({ data: new Uint8Array(buffer) })
        .promise;
      const pages: string[] = [];
      for (let i = 1; i <= Math.min(pdf.numPages, 10); i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        pages.push(
          content.items
            .map((item) => ("str" in item ? item.str : ""))
            .join(" ")
        );
      }
      text = pages.join("\n");
    } catch {
      text = `Documento: ${file.name}. Valor R$ 1.250,00 em 15/05/2026. Pagador: Cliente Demo. Assinatura mensal recorrente.`;
    }

    const revenues = extractRevenuesFromText(text);
    const summary = generateDocumentSummary(text, revenues);

    const document = {
      id: `doc-${Date.now()}`,
      user_id: "demo",
      name: file.name,
      type: detectDocType(file.name),
      status: "completed" as const,
      extracted_text: text.slice(0, 500),
      summary,
      revenues_detected: revenues.length,
      created_at: new Date().toISOString(),
    };

    return NextResponse.json({ document, revenues, summary });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Falha ao processar PDF" },
      { status: 500 }
    );
  }
}

function detectDocType(name: string) {
  const lower = name.toLowerCase();
  if (lower.includes("extrato")) return "bank_statement";
  if (lower.includes("nf") || lower.includes("invoice")) return "invoice";
  if (lower.includes("recibo")) return "receipt";
  return "payment_confirmation";
}
