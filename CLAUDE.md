# Coach de Definição

App pessoal (PWA) que aplica o plano de definição: meta do dia, cardápio,
treino A/B/C, check-in e progresso.

## Stack
- Vite + React + TypeScript, Tailwind CSS
- Supabase (login por link mágico, Postgres com RLS, Edge Functions)
- Deploy na Vercel; PWA com vite-plugin-pwa; testes com Vitest

## Como trabalhar comigo
- Estou aprendendo: explique cada passo e o porquê ANTES de mudar arquivos.
- Mudanças pequenas: uma tela ou uma função por vez.
- Nunca coloque chaves secretas no código; use .env.local.
- Rode `npx vitest` antes de dizer que terminou.

## Regras do domínio
- Meta do dia = base + % das calorias do exercício (src/regras/metaDoDia.ts).
- Proteína e gordura fixas; carboidrato é o que sobra.
- Calorias do dia menos exercício nunca abaixo de ~1.950 kcal.
- Dados vindos do Strava NÃO podem ser enviados para IA.
- Acessibilidade: label em todo campo, toque ≥ 44 px, contraste ≥ 4,5:1.

## Design
- Tema escuro: fundo #0E1116, cartões #161B22, texto #F2F4F7,
  texto secundário #A3ABB8, destaque #C5F158.
- Fontes: Inter (texto) e Space Grotesk (títulos e números).
