import { useState, type FormEvent } from 'react'
import { erroNovaSenha, mensagemErroTrocar, SENHA_MIN } from '../auth/senha'
import { supabase } from '../lib/supabase'

// Define a senha (primeira vez) ou troca a senha atual, com updateUser.
// Serve para entrar com "Entrar com senha" no app instalado no iPhone.

const foco = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-destaque'
const estiloCampo = (comErro: boolean) =>
  `mt-2 min-h-11 w-full rounded-xl border bg-fundo px-4 text-texto ${foco} ${
    comErro ? 'border-red-400' : 'border-secundario/70'
  }`

export function TrocarSenha({ email }: { email: string }) {
  const [senha, setSenha] = useState('')
  const [confirmacao, setConfirmacao] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')
  const [aviso, setAviso] = useState('')

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setAviso('')
    const problema = erroNovaSenha(senha, confirmacao)
    if (problema) {
      setErro(problema)
      return
    }
    setErro('')
    setSalvando(true)
    const { error } = await supabase.auth.updateUser({ password: senha })
    setSalvando(false)
    if (error) {
      setErro(mensagemErroTrocar(error))
      return
    }
    setSenha('')
    setConfirmacao('')
    setAviso('Senha salva. Da próxima vez, use "Entrar com senha".')
  }

  const limpar = () => {
    setErro('')
    setAviso('')
  }
  const idsDica = erro ? 'senha-dica senha-erro' : 'senha-dica'

  return (
    <section aria-labelledby="titulo-senha" className="rounded-[20px] border border-borda bg-cartao p-[18px]">
      <h2 id="titulo-senha" className="font-titulo text-lg font-bold">
        Senha
      </h2>
      <p className="mt-1 text-sm text-secundario">Crie ou troque a senha para entrar sem precisar do link.</p>

      <form className="mt-4" onSubmit={salvar} noValidate>
        {/* Ajuda o iPhone/navegador a guardar a senha junto com o e-mail certo. */}
        <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />

        <label htmlFor="nova-senha" className="block text-sm font-medium">
          Nova senha
        </label>
        <input
          id="nova-senha"
          type="password"
          autoComplete="new-password"
          value={senha}
          onChange={(e) => {
            setSenha(e.target.value)
            limpar()
          }}
          aria-invalid={!!erro}
          aria-describedby={idsDica}
          className={estiloCampo(!!erro)}
        />
        <p id="senha-dica" className="mt-1.5 text-xs text-secundario">
          Mínimo de {SENHA_MIN} caracteres.
        </p>

        <label htmlFor="confirmar-senha" className="mt-4 block text-sm font-medium">
          Repita a nova senha
        </label>
        <input
          id="confirmar-senha"
          type="password"
          autoComplete="new-password"
          value={confirmacao}
          onChange={(e) => {
            setConfirmacao(e.target.value)
            limpar()
          }}
          aria-invalid={!!erro}
          aria-describedby={erro ? 'senha-erro' : undefined}
          className={estiloCampo(!!erro)}
        />

        {erro && (
          <p id="senha-erro" role="alert" className="mt-2 text-sm text-red-300">
            {erro}
          </p>
        )}

        <button
          type="submit"
          disabled={salvando}
          className={`mt-4 min-h-11 w-full rounded-xl bg-destaque px-4 font-semibold text-fundo hover:brightness-110 disabled:cursor-wait disabled:opacity-70 ${foco}`}
        >
          {salvando ? 'Salvando…' : 'Salvar senha'}
        </button>
      </form>

      <div role="status" aria-live="polite" className="mt-3 min-h-5 text-sm text-destaque">
        {aviso}
      </div>
    </section>
  )
}
