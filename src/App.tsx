import { Navigate, Route, Routes } from 'react-router'
import { useSession } from './auth/useSession'
import { BarraNavegacao } from './componentes/BarraNavegacao'
import { supabase } from './lib/supabase'
import { Checkin } from './telas/Checkin'
import { Dieta } from './telas/Dieta'
import { Hoje } from './telas/Hoje'
import { Login } from './telas/Login'
import { Provisoria } from './telas/Provisoria'
import { Treino } from './telas/Treino'

function App() {
  const { session, carregando } = useSession()

  if (carregando) {
    return (
      <main className="flex min-h-dvh items-center justify-center p-6">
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
    <div className="mx-auto flex min-h-dvh max-w-md flex-col">
      <main className="flex-1 px-[18px] pt-5 pb-3">
        <Routes>
          <Route path="/" element={<Hoje userId={session.user.id} />} />
          <Route path="/treino" element={<Treino userId={session.user.id} />} />
          <Route path="/dieta" element={<Dieta userId={session.user.id} />} />
          <Route path="/checkin" element={<Checkin userId={session.user.id} />} />
          <Route
            path="/progresso"
            element={
              <Provisoria titulo="Progresso">
                {/* Provisório: nenhum mockup tem o "Sair"; fica aqui até decidirmos o lugar. */}
                <p className="text-sm text-secundario">Você entrou como {session.user.email}</p>
                <button
                  type="button"
                  onClick={() => supabase.auth.signOut()}
                  className="min-h-11 self-start rounded-xl border border-borda-forte px-4 text-sm font-semibold text-texto hover:bg-elevado focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-destaque"
                >
                  Sair
                </button>
              </Provisoria>
            }
          />
          {/* Endereço desconhecido volta para Hoje. */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <BarraNavegacao />
    </div>
  )
}

export default App
