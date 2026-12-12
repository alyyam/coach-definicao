import { useSession } from './auth/useSession'
import { supabase } from './lib/supabase'
import { Login } from './telas/Login'

function App() {
  const { session, carregando } = useSession()

  if (carregando) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <p role="status" className="text-secundario">
          Carregando…
        </p>
      </main>
    )
  }

  if (!session) {
    return <Login />
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <section className="w-full max-w-sm rounded-2xl bg-cartao p-6 shadow-lg">
        <h1 className="font-titulo text-2xl font-bold">Olá!</h1>
        <p className="mt-2 break-all text-secundario">
          Você entrou como {session.user.email}
        </p>
        <button
          type="button"
          onClick={() => supabase.auth.signOut()}
          className="mt-6 min-h-11 w-full rounded-xl border border-secundario/40 px-4 font-semibold text-texto transition hover:bg-fundo focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-destaque"
        >
          Sair
        </button>
      </section>
    </main>
  )
}

export default App
