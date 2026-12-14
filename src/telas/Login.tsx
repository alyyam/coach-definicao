import { useRef, useState, type FormEvent } from 'react'
import { mensagemErroEntrar, mensagemErroLink } from '../auth/senha'
import { supabase } from '../lib/supabase'

// Dois jeitos de entrar:
// - Link por e-mail (signInWithOtp): bom no computador.
// - E-mail + senha (signInWithPassword): bom no app instalado no iPhone,
//   que não divide o login com o Safari (onde o link abre).
// A senha é criada depois de entrar, na aba Progresso.

type Modo = 'link' | 'senha'

const foco = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-destaque'
const estiloCampo = (comErro: boolean) =>
  `mt-2 min-h-11 w-full rounded-xl border bg-fundo px-4 text-texto placeholder:text-secundario ${foco} ${
    comErro ? 'border-red-400' : 'border-secundario/70'
  }`
const botaoPrincipal = `mt-4 min-h-11 w-full rounded-xl bg-destaque px-4 font-semibold text-fundo transition hover:brightness-110 disabled:cursor-wait disabled:opacity-70 ${foco}`
const botaoSecundario = `mt-3 min-h-11 w-full rounded-xl px-3 text-sm font-semibold text-destaque hover:bg-elevado ${foco}`

export function Login() {
  const [modo, setModo] = useState<Modo>('link')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const [erro, setErro] = useState('')
  const [aviso, setAviso] = useState('')
  const campoSenha = useRef<HTMLInputElement>(null)

  function trocarModo() {
    setModo(modo === 'link' ? 'senha' : 'link')
    setErro('')
    setAviso('')
    setSenha('')
  }

  async function enviarLink(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setErro('')
    setAviso('')
    if (email.trim() === '') {
      setErro('Digite seu e-mail.')
      return
    }
    setOcupado(true)
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      // O link do e-mail volta para o mesmo endereço em que o app está aberto.
      options: { emailRedirectTo: window.location.origin },
    })
    setOcupado(false)
    if (error) setErro(mensagemErroLink(error))
    else setAviso(`Enviamos um link para ${email.trim()}. Abra o e-mail e toque em "Sign in".`)
  }

  async function entrarComSenha(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setErro('')
    if (email.trim() === '' || senha === '') {
      setErro('Digite seu e-mail e sua senha.')
      return
    }
    setOcupado(true)
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: senha })
    if (error) {
      setErro(mensagemErroEntrar(error))
      setOcupado(false)
      campoSenha.current?.focus()
    }
    // Deu certo: o useSession percebe a entrada e o app troca de tela sozinho.
  }

  const idErro = erro ? 'login-erro' : undefined

  return (
    <main className="flex min-h-dvh items-center justify-center p-6">
      <section className="w-full max-w-sm rounded-2xl bg-cartao p-6 shadow-lg">
        <h1 className="font-titulo text-2xl font-bold">Coach de Definição</h1>
        <p className="mt-2 text-secundario">
          {modo === 'link'
            ? 'Entre com seu e-mail. Vamos mandar um link de acesso.'
            : 'Entre com seu e-mail e a senha que você criou.'}
        </p>

        <form className="mt-6" onSubmit={modo === 'link' ? enviarLink : entrarComSenha} noValidate>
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
              setErro('')
            }}
            aria-invalid={!!erro}
            aria-describedby={idErro}
            className={estiloCampo(!!erro)}
            placeholder="voce@exemplo.com"
          />

          {modo === 'senha' && (
            <>
              <label htmlFor="senha" className="mt-4 block text-sm font-medium">
                Senha
              </label>
              <input
                id="senha"
                ref={campoSenha}
                type="password"
                autoComplete="current-password"
                autoFocus
                required
                value={senha}
                onChange={(e) => {
                  setSenha(e.target.value)
                  setErro('')
                }}
                aria-invalid={!!erro}
                aria-describedby={idErro}
                className={estiloCampo(!!erro)}
              />
            </>
          )}

          {erro && (
            <p id="login-erro" role="alert" className="mt-2 text-sm text-red-300">
              {erro}
            </p>
          )}

          <button type="submit" disabled={ocupado} className={botaoPrincipal}>
            {modo === 'link' ? (ocupado ? 'Enviando…' : 'Enviar link') : ocupado ? 'Entrando…' : 'Entrar'}
          </button>
        </form>

        <button type="button" onClick={trocarModo} className={botaoSecundario}>
          {modo === 'link' ? 'Entrar com senha' : 'Receber link por e-mail'}
        </button>

        {/* Avisos que não são erro (ex.: link enviado): o leitor de tela anuncia. */}
        <div role="status" aria-live="polite" className="mt-3 min-h-5 text-sm text-destaque">
          {aviso}
        </div>
      </section>
    </main>
  )
}
