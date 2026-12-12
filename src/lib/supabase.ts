import { createClient } from '@supabase/supabase-js'

// Os valores vêm do .env.local (que não vai para o Git).
// A chave publishable é pública por natureza: quem protege os dados é o RLS no banco.
// Nunca use a chave secret (ou service_role) aqui.
const url = import.meta.env.VITE_SUPABASE_URL
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!url || !publishableKey) {
  throw new Error(
    'Faltou VITE_SUPABASE_URL ou VITE_SUPABASE_PUBLISHABLE_KEY no .env.local. ' +
      'Preencha os valores e reinicie o npm run dev.',
  )
}

// Um único cliente, compartilhado pelo app inteiro.
export const supabase = createClient(url, publishableKey)
