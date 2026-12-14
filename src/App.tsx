import { Navigate, Route, Routes } from 'react-router'
import { useSession } from './auth/useSession'
import { BarraNavegacao } from './componentes/BarraNavegacao'
import { Checkin } from './telas/Checkin'
import { Dieta } from './telas/Dieta'
import { Hoje } from './telas/Hoje'
import { Login } from './telas/Login'
import { Progresso } from './telas/Progresso'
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
            element={<Progresso userId={session.user.id} email={session.user.email} />}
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
