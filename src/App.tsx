import { useState } from 'react'

function App() {
  const [count, setCount] = useState(0)

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <section className="w-full max-w-sm rounded-2xl bg-cartao p-6 shadow-lg">
        <h1 className="font-titulo text-2xl font-bold">Coach de Definição</h1>
        <p className="mt-2 text-secundario">
          Tailwind funcionando com o tema escuro do app.
        </p>
        <button
          type="button"
          className="mt-6 min-h-11 w-full rounded-xl bg-destaque px-4 font-semibold text-fundo transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-destaque"
          onClick={() => setCount((c) => c + 1)}
        >
          Cliques: {count}
        </button>
      </section>
    </main>
  )
}

export default App
