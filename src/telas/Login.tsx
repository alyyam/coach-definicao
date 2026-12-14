import { useEffect, useRef, useState, type FormEvent } from 'react'
import { erroDeFormato, limparCodigo, mensagemDoErro } from '../auth/codigo'
import { supabase } from '../lib/supabase'

// Login sem senha em duas etapas:
// 1. E-mail → o Supabase manda UM e-mail com o código e com o link.
// 2. Código → verifyOtp. (O link continua valendo, para quem abre no computador.)
// O código é o jeito que funciona no app instalado no iPhone, que não
// divide o login com o Safari (onde o link abre).

type Etapa = 'email' | 'codigo'

const foco = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-destaque'
const estiloCampo = (comErro: boolean) =>
  `mt-2 min-h-11 w-full rounded-xl border bg-fundo px-4 text-texto placeholder:text-secundario ${foco} ${
    comErro ? 'border-red-400' : 'border-secundario/70'
  }`
const botaoPrincipal = `mt-4 min-h-11 w-full rounded-xl bg-destaque px-4 font-semibold text-fundo transition hover:brightness-110 disabled:cursor-wait disabled:opacity-70 ${foco}`
const botaoSecundario = `min-h-11 rounded-xl px-3 text-sm font-semibold text-destaque hover:bg-elevado disabled:cursor-wait disabled:opacity-60 ${foco}`

export function Login() {
  const [etapa, setEtapa] = useState<Etapa>('email')
  const [email, setEmail] = useState('')
  const [codigo, setCodigo] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [verificando, setVerificando] = useState(false)
  const [erroEmail, setErroEmail] = useState('')
  const [erroCodigo, setErroCodigo] = useState('')
  const [aviso, setAviso] = useState('')
  const campoCodigo = useRef<HTMLInputElement>(null)

  // Ao chegar na etapa do código, o cursor já vai para o campo.
  useEffect(() => {
    if (etapa === 'codigo') campoCodigo.current?.focus()
  }, [etapa])

  /** Pede ao Supabase o e-mail com código e link. Devolve true se deu certo. */
  async function pedirCodigo(): Promise<boolean> {
    setEnviando(true)
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      // O link do e-mail volta para o mesmo endereço em que o app está aberto.
      options: { emailRedirectTo: window.location.origin },
    })
    setEnviando(false)
    if (error) {
      const msg = mensagemDoErro(error)
      const texto = msg.startsWith('Muitas') ? msg : `Não deu para enviar o e-mail: ${error.message}`
      if (etapa === 'email') setErroEmail(texto)
      else setErroCodigo(texto)
      return false
    }
    return true
  }

  async function enviarEmail(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setErroEmail('')
    if (await pedirCodigo()) {
      setCodigo('')
      setErroCodigo('')
      setAviso('')
      setEtapa('codigo')
    }
  }

  async function verificarCodigo(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setAviso('')
    const limpo = limparCodigo(codigo)
    const formato = erroDeFormato(limpo)
    if (formato) {
      setErroCodigo(formato)
      campoCodigo.current?.focus()
      return
    }

    setErroCodigo('')
    setVerificando(true)
    const { error } = await supabase.auth.verifyOtp({ email: email.trim(), token: limpo, type: 'email' })
    if (error) {
      setErroCodigo(mensagemDoErro(error))
      setVerificando(false)
      campoCodigo.current?.focus()
    }
    // Deu certo: o useSession percebe a entrada e o app troca de tela sozinho.
  }

  async function reenviar() {
    setErroCodigo('')
    setAviso('')
    if (await pedirCodigo()) {
      setCodigo('')
      setAviso(`Enviamos um novo código para ${email.trim()}.`)
      campoCodigo.current?.focus()
    }
  }

  function trocarEmail() {
    setEtapa('email')
    setCodigo('')
    setErroCodigo('')
    setAviso('')
  }

  return (
    <main className="flex min-h-dvh items-center justify-center p-6">
      <section className="w-full max-w-sm rounded-2xl bg-cartao p-6 shadow-lg">
        <h1 className="font-titulo text-2xl font-bold">Coach de Definição</h1>

        {etapa === 'email' ? (
          <>
            <p className="mt-2 text-secundario">Entre com seu e-mail. Vamos mandar um código de acesso, sem senha.</p>
            <form className="mt-6" onSubmit={enviarEmail} noValidate>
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
                onChange={(e) => {
                  setEmail(e.target.value)
                  setErroEmail('')
                }}
                aria-invalid={!!erroEmail}
                aria-describedby={erroEmail ? 'email-erro' : undefined}
                className={estiloCampo(!!erroEmail)}
                placeholder="voce@exemplo.com"
              />
              {erroEmail && (
                <p id="email-erro" role="alert" className="mt-2 text-sm text-red-300">
                  {erroEmail}
                </p>
              )}
              <button type="submit" disabled={enviando || email.trim() === ''} className={botaoPrincipal}>
                {enviando ? 'Enviando…' : 'Enviar código'}
              </button>
            </form>
          </>
        ) : (
          <>
            <p className="mt-2 text-secundario">
              Enviamos um e-mail para <strong className="break-all text-texto">{email.trim()}</strong>. Digite o
              código que chegou. No computador, você também pode tocar no link do e-mail.
            </p>
            <form className="mt-6" onSubmit={verificarCodigo} noValidate>
              <label htmlFor="codigo" className="block text-sm font-medium">
                Código do e-mail
              </label>
              <input
                id="codigo"
                ref={campoCodigo}
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={14}
                value={codigo}
                onChange={(e) => {
                  setCodigo(e.target.value)
                  setErroCodigo('')
                }}
                aria-invalid={!!erroCodigo}
                aria-describedby={erroCodigo ? 'codigo-dica codigo-erro' : 'codigo-dica'}
                className={`${estiloCampo(!!erroCodigo)} text-center font-titulo text-2xl font-semibold tracking-[0.3em]`}
              />
              <p id="codigo-dica" className="mt-1.5 text-xs text-secundario">
                Só os números. O código vale por pouco tempo.
              </p>
              {erroCodigo && (
                <p id="codigo-erro" role="alert" className="mt-2 text-sm text-red-300">
                  {erroCodigo}
                </p>
              )}
              <button type="submit" disabled={verificando} className={botaoPrincipal}>
                {verificando ? 'Entrando…' : 'Entrar'}
              </button>
            </form>

            <div className="mt-3 flex flex-wrap justify-between gap-2">
              <button type="button" onClick={reenviar} disabled={enviando} className={botaoSecundario}>
                {enviando ? 'Reenviando…' : 'Reenviar código'}
              </button>
              <button type="button" onClick={trocarEmail} className={botaoSecundario}>
                Usar outro e-mail
              </button>
            </div>
          </>
        )}

        {/* Avisos que não são erro (ex.: código reenviado): o leitor de tela anuncia. */}
        <div role="status" aria-live="polite" className="mt-3 min-h-5 text-sm text-destaque">
          {aviso}
        </div>
      </section>
    </main>
  )
}
