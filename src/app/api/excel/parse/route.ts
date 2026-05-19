import { parseExcelFile } from "@/lib/excel-parser";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    if (!file) {
      return NextResponse.json({ error: "Arquivo obrigatório" }, { status: 400 });
    }
    const buffer = await file.arrayBuffer();
    const result = await parseExcelFile(buffer, file.name);
    return NextResponse.json(result);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Falha ao processar Excel" }, { status: 500 });
  }
}
