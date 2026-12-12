/// <reference types="vite/client" />

// Variáveis de ambiente lidas do .env.local (ver src/lib/supabase.ts).
interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string
  readonly VITE_SUPABASE_PUBLISHABLE_KEY: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
