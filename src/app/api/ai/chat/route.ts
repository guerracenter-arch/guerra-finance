import { generateAIResponse, type ChatMessage } from "@/lib/ai/assistant";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const messages = body.messages as ChatMessage[];

    if (!messages?.length) {
      return NextResponse.json({ error: "Mensagens obrigatórias" }, { status: 400 });
    }

    const reply = await generateAIResponse(messages);
    return NextResponse.json({ reply });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Erro no assistente IA" },
      { status: 500 }
    );
  }
}
