import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { boletoId } = await request.json();

    if (!boletoId) {
      return NextResponse.json({ error: "boletoId obrigatório" }, { status: 400 });
    }

    // Future: integrate email/WhatsApp + Asaas notifications
    return NextResponse.json({
      success: true,
      message: `Lembrete automático agendado para boleto ${boletoId}`,
      sentAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json({ error: "Falha ao enviar lembrete" }, { status: 500 });
  }
}
