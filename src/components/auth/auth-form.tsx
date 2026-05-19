"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { setDemoSession } from "@/lib/auth/demo";
import { isDemoMode } from "@/lib/utils";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

type AuthMode = "login" | "register" | "forgot";

export function AuthForm({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      if (isDemoMode()) {
        if (mode === "forgot") {
          setSuccess("Link de recuperação enviado (modo demo).");
          setLoading(false);
          return;
        }
        setDemoSession();
        document.cookie = "guerra_demo_auth=true; path=/; max-age=604800";
        router.push(mode === "register" ? "/onboarding" : "/dashboard");
        router.refresh();
        return;
      }

      const { createClient } = await import("@/lib/supabase/client");
      const supabase = createClient();

      if (mode === "login") {
        const { error: err } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (err) throw err;
        router.push("/dashboard");
      } else if (mode === "register") {
        const { error: err } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName } },
        });
        if (err) throw err;
        router.push("/onboarding");
      } else {
        const { error: err } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/login`,
        });
        if (err) throw err;
        setSuccess("Verifique seu e-mail para redefinir a senha.");
      }
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Erro ao processar solicitação");
    } finally {
      setLoading(false);
    }
  }

  const titles = {
    login: "Bem-vindo de volta",
    register: "Crie sua conta",
    forgot: "Recuperar senha",
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={handleSubmit}
      className="space-y-4 w-full max-w-md"
    >
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-graphite-100">{titles[mode]}</h2>
        <p className="text-sm text-graphite-500 mt-1">
          {mode === "login" && "Acesse seu painel financeiro premium"}
          {mode === "register" && "Comece a gerenciar suas finanças hoje"}
          {mode === "forgot" && "Enviaremos um link para seu e-mail"}
        </p>
      </div>

      {isDemoMode() && mode !== "forgot" && (
        <div className="p-3 rounded-xl bg-brand/10 border border-brand/20 text-xs text-brand-light">
          Modo demo ativo — use qualquer e-mail e senha para entrar.
        </div>
      )}

      {mode === "register" && (
        <Input
          label="Nome completo"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Seu nome"
          required
        />
      )}

      <Input
        label="E-mail"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="voce@empresa.com"
        required
      />

      {mode !== "forgot" && (
        <Input
          label="Senha"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          required
          minLength={6}
        />
      )}

      {error && (
        <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
          {error}
        </p>
      )}
      {success && (
        <p className="text-sm text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-3 py-2">
          {success}
        </p>
      )}

      <Button type="submit" className="w-full" size="lg" loading={loading}>
        {mode === "login" && "Entrar"}
        {mode === "register" && "Criar conta"}
        {mode === "forgot" && "Enviar link"}
      </Button>

      <div className="text-center text-sm text-graphite-500 pt-2">
        {mode === "login" && (
          <>
            <Link href="/forgot-password" className="text-brand hover:underline">
              Esqueceu a senha?
            </Link>
            <span className="mx-2">·</span>
            <Link href="/register" className="text-brand hover:underline">
              Criar conta
            </Link>
          </>
        )}
        {mode === "register" && (
          <Link href="/login" className="text-brand hover:underline">
            Já tem conta? Entrar
          </Link>
        )}
        {mode === "forgot" && (
          <Link href="/login" className="text-brand hover:underline">
            Voltar ao login
          </Link>
        )}
      </div>
    </motion.form>
  );
}
