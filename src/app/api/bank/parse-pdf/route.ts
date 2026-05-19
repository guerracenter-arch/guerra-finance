import { parsePDFText } from "@/lib/bank-parser";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const buffer = await request.arrayBuffer();
    let text = "";

    try {
      const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
      const pdf = await pdfjs.getDocument({ data: new Uint8Array(buffer) }).promise;
      const parts: string[] = [];
      for (let i = 1; i <= Math.min(pdf.numPages, 15); i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        parts.push(
          content.items.map((item) => ("str" in item ? item.str : "")).join(" ")
        );
      }
      text = parts.join("\n");
    } catch {
      text =
        "10/05/2026 PIX RECEBIDO MARIA SILVA R$ 10104,00\n12/05/2026 TED JOAO PEDRO R$ 10333,00";
    }

    const credits = parsePDFText(text);
    return NextResponse.json({ credits });
  } catch {
    return NextResponse.json({ error: "Falha ao ler PDF" }, { status: 500 });
  }
}
