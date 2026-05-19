# Guerra Finance

**Plataforma de inteligência financeira para recebíveis de construção civil** — importação Excel-first, conciliação bancária automática e gestão de inadimplência.

Não é um CRM genérico. É especializado em incorporadoras, construtoras e empreendimentos imobiliários (ex.: *Bravani Caminho das Árvores*).

## Funcionalidades

| Módulo | Descrição |
|--------|-----------|
| **Importar Excel** | Upload da planilha → detecção de clientes, unidades, parcelas → tela de revisão → criação automática no banco |
| **Clientes** | Carteira por unidade, contrato, saldo, inadimplência |
| **Parcelas** | Cronograma completo com filtros |
| **Extratos** | PDF, CSV, OFX → matching automático |
| **Receitas não identificadas** | Classificação manual + regras futuras |
| **Conciliação** | Histórico e revisão de matches |
| **Relatórios** | Dashboards executivos, aging, fluxo de caixa |
| **Dashboard** | KPIs de recebíveis e prioridade de cobrança |

## Rodar localmente

```bash
cd C:\Users\rafae\guerra-finance
npm install
npm run dev
```

Abra **http://localhost:3000** → Entrar (qualquer e-mail/senha em modo demo).

## Fluxo recomendado

1. **Importar Excel** — suba a planilha do empreendimento  
2. **Revisar** — edite, mescle duplicados, confirme  
3. **Extratos bancários** — concilie créditos  
4. **Receitas não identificadas** — classifique o que sobrou  
5. **Relatórios** — visão para diretoria  

## Stack

Next.js 15 · TypeScript · Tailwind · Framer Motion · Recharts · xlsx · Supabase (opcional)

## Variáveis de ambiente

Ver `.env.example`. Com `NEXT_PUBLIC_DEMO_MODE=true`, dados persistem em `localStorage`.
