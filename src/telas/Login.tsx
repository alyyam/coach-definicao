import { useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'

type Situacao = 'parado' | 'enviando' | 'enviado' | 'erro'

export function Login() {
  const [email, setEmail] = useState('')
  const [situacao, setSituacao] = useState<Situacao>('parado')
  const [mensagemErro, setMensagemErro] = useState('')

  async function enviarLink(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setSituacao('enviando')
    setMensagemErro('')

    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      // Volta para o mesmo endereço em que o app está aberto
      // (localhost agora, Vercel depois).
      options: { emailRedirectTo: window.location.origin },
    })

    if (error) {
      setMensagemErro(error.message)
      setSituacao('erro')
    } else {
      setSituacao('enviado')
    }
  }

  const enviando = situacao === 'enviando'

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <section className="w-full max-w-sm rounded-2xl bg-cartao p-6 shadow-lg">
        <h1 className="font-titulo text-2xl font-bold">Coach de Definição</h1>
        <p className="mt-2 text-secundario">
          Entre com seu e-mail. Vamos mandar um link de acesso, sem senha.
        </p>

        <form className="mt-6" onSubmit={enviarLink}>
          <label htmlFor="email" className="block text-sm font-medium">
            E-mail
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-2 min-h-11 w-full rounded-xl border border-secundario/70 bg-fundo px-4 text-texto placeholder:text-secundario focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-destaque"
            placeholder="voce@exemplo.com"
          />

          <button
            type="submit"
            disabled={enviando}
            className="mt-4 min-h-11 w-full rounded-xl bg-destaque px-4 font-semibold text-fundo transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-destaque disabled:cursor-wait disabled:opacity-70"
          >
            {enviando ? 'Enviando…' : 'Enviar link de acesso'}
          </button>
        </form>

        {/* aria-live: leitores de tela anunciam a mensagem quando ela muda */}
        <div role="status" aria-live="polite" className="mt-4 min-h-6">
          {situacao === 'enviado' && (
            <p className="text-destaque">
              Pronto! Confira seu e-mail e toque no link para entrar.
            </p>
          )}
          {situacao === 'erro' && (
            <p className="text-red-300">
              Não deu para enviar o link: {mensagemErro}
            </p>
          )}
        </div>
      </section>
    </main>
  )
}
