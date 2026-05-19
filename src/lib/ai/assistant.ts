import { DEMO_INSIGHTS, DEMO_METRICS } from "@/lib/mock-data";
import { formatCurrency } from "@/lib/utils";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const SYSTEM_CONTEXT = `You are Guerra Finance AI, a premium financial assistant for Brazilian businesses.`;

export async function generateAIResponse(
  messages: ChatMessage[]
): Promise<string> {
  const lastUser = [...messages].reverse().find((m) => m.role === "user");
  const question = lastUser?.content.toLowerCase() || "";

  if (process.env.OPENAI_API_KEY && !process.env.OPENAI_API_KEY.includes("your")) {
    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content: `${SYSTEM_CONTEXT} Use dados: MRR ${formatCurrency(DEMO_METRICS.recurringRevenue)}, receita mensal ${formatCurrency(DEMO_METRICS.monthlyRevenue)}, ${DEMO_METRICS.activeClients} clientes ativos. Responda em português, de forma concisa e profissional.`,
            },
            ...messages.map((m) => ({ role: m.role, content: m.content })),
          ],
          max_tokens: 500,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        return (
          data.choices?.[0]?.message?.content ||
          getMockResponse(question)
        );
      }
    } catch {
      // fall through to mock
    }
  }

  return getMockResponse(question);
}

function getMockResponse(question: string): string {
  if (
    question.includes("receita") ||
    question.includes("faturamento") ||
    question.includes("revenue")
  ) {
    return `Sua receita total é ${formatCurrency(DEMO_METRICS.totalRevenue)}, com ${formatCurrency(DEMO_METRICS.monthlyRevenue)} neste mês (+${DEMO_METRICS.revenueGrowth}% vs mês anterior). O MRR representa ${formatCurrency(DEMO_METRICS.recurringRevenue)} (${Math.round((DEMO_METRICS.recurringRevenue / DEMO_METRICS.monthlyRevenue) * 100)}% da receita mensal).`;
  }

  if (
    question.includes("cliente") ||
    question.includes("client") ||
    question.includes("crm")
  ) {
    return `Você tem ${DEMO_METRICS.activeClients} clientes ativos (+${DEMO_METRICS.clientGrowth}% este mês). Atenção: Consultoria Horizonte está em status de risco com pagamento atrasado. TechVentures e Mercado Digital são seus maiores contribuidores de receita.`;
  }

  if (
    question.includes("boleto") ||
    question.includes("pagamento") ||
    question.includes("cobrança")
  ) {
    return `Há ${DEMO_METRICS.pendingPayments} pagamentos pendentes. O boleto de Consultoria Horizonte (R$ 22.400) está vencido — recomendo enviar lembrete automático hoje. 2 boletos futuros totalizam R$ 60.050 com vencimento em junho.`;
  }

  if (
    question.includes("anomalia") ||
    question.includes("risco") ||
    question.includes("problema")
  ) {
    const anomaly = DEMO_INSIGHTS.find((i) => i.type === "anomaly");
    return anomaly
      ? `${anomaly.title}: ${anomaly.description}`
      : "Nenhuma anomalia crítica detectada no momento.";
  }

  if (question.includes("resumo") || question.includes("summary")) {
    const summary = DEMO_INSIGHTS.find((i) => i.type === "summary");
    return summary
      ? summary.description
      : "Seu negócio está saudável com crescimento consistente de receita e MRR.";
  }

  return `Com base nos seus dados financeiros: receita mensal de ${formatCurrency(DEMO_METRICS.monthlyRevenue)}, MRR de ${formatCurrency(DEMO_METRICS.recurringRevenue)} e ${DEMO_METRICS.activeClients} clientes ativos. Posso detalhar receitas, clientes, boletos, anomalias ou gerar um resumo executivo. O que gostaria de explorar?`;
}
