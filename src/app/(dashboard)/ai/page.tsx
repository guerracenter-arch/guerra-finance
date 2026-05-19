"use client";

import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DEMO_INSIGHTS } from "@/lib/mock-data";
import type { ChatMessage } from "@/lib/ai/assistant";
import { motion } from "framer-motion";
import { Brain, Send, Sparkles } from "lucide-react";
import { useRef, useState } from "react";

const suggestions = [
  "Qual é minha receita mensal?",
  "Quais clientes estão em risco?",
  "Resumo financeiro do mês",
  "Detectar anomalias",
];

export default function AIPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Olá! Sou o assistente Guerra Finance. Posso analisar suas receitas, clientes, boletos e detectar oportunidades. Como posso ajudar?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  async function sendMessage(text: string) {
    if (!text.trim() || loading) return;

    const userMsg: ChatMessage = { role: "user", content: text };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Desculpe, ocorreu um erro. Tente novamente.",
        },
      ]);
    } finally {
      setLoading(false);
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    }
  }

  return (
    <>
      <Header
        title="IA Financeira"
        subtitle="Assistente inteligente para decisões financeiras"
      />
      <div className="p-4 lg:p-8 flex flex-col lg:flex-row gap-6 h-[calc(100vh-5rem)]">
        <Card className="lg:w-80 p-4 shrink-0 hidden lg:block overflow-y-auto">
          <h3 className="text-sm font-medium text-graphite-400 mb-3 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-brand" />
            Insights automáticos
          </h3>
          <div className="space-y-3">
            {DEMO_INSIGHTS.map((insight) => (
              <button
                key={insight.id}
                onClick={() => sendMessage(insight.title)}
                className="w-full text-left p-3 rounded-xl bg-surface-muted hover:bg-surface-border/50 transition-colors"
              >
                <p className="text-sm font-medium text-graphite-200">
                  {insight.title}
                </p>
                <p className="text-xs text-graphite-500 mt-1 line-clamp-2">
                  {insight.description}
                </p>
              </button>
            ))}
          </div>
        </Card>

        <Card className="flex-1 flex flex-col min-h-0">
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
                    msg.role === "user"
                      ? "bg-brand text-surface"
                      : "bg-surface-muted text-graphite-200 border border-surface-border"
                  }`}
                >
                  {msg.role === "assistant" && (
                    <Brain className="w-4 h-4 text-brand mb-2" />
                  )}
                  {msg.content}
                </div>
              </motion.div>
            ))}
            {loading && (
              <div className="flex gap-1 px-4">
                <span className="w-2 h-2 bg-brand rounded-full animate-bounce" />
                <span className="w-2 h-2 bg-brand rounded-full animate-bounce [animation-delay:0.1s]" />
                <span className="w-2 h-2 bg-brand rounded-full animate-bounce [animation-delay:0.2s]" />
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <div className="p-4 border-t border-surface-border">
            <div className="flex flex-wrap gap-2 mb-3">
              {suggestions.map((s) => (
                <button
                  key={s}
                  onClick={() => sendMessage(s)}
                  className="text-xs px-3 py-1.5 rounded-full border border-surface-border text-graphite-400 hover:border-brand/50 hover:text-brand transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="flex gap-2"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Pergunte sobre suas finanças..."
                className="flex-1 h-11 px-4 rounded-xl bg-surface-muted border border-surface-border text-graphite-100 placeholder:text-graphite-600 focus:outline-none focus:ring-2 focus:ring-brand/30"
              />
              <Button type="submit" disabled={loading || !input.trim()}>
                <Send className="w-4 h-4" />
              </Button>
            </form>
          </div>
        </Card>
      </div>
    </>
  );
}
