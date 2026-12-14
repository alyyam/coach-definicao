import { useEffect, useRef, useState, type FormEvent, type ReactNode, type RefObject } from 'react'
import { useNavigate } from 'react-router'
import { buscarCheckinDeHoje, salvarCheckinDeHoje } from '../dados/checkin'
import {
  lerDecimal,
  validarCheckin,
  type CamposCheckin,
  type ErrosCheckin,
} from '../regras/validarCheckin'
import { dataPorExtenso } from '../util/datas'

// Visual: docs/design/Checkin.html

const VAZIO: CamposCheckin = { peso: '', sono: '', energia: null, cintura: '', exercicio: '0' }
const ORDEM_DOS_CAMPOS: (keyof CamposCheckin)[] = ['peso', 'sono', 'energia', 'cintura', 'exercicio']

/** 74.8 → "74,8" (sem ponto de milhar, até 2 casas). */
const decimalParaTexto = (n: number) =>
  n.toLocaleString('pt-BR', { maximumFractionDigits: 2, useGrouping: false })

const foco = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-destaque'
const cartao = 'rounded-[20px] border border-borda bg-cartao p-[18px]'
const estiloCampo = (comErro: boolean) =>
  `h-12 w-full rounded-xl border bg-fundo text-center text-texto placeholder:text-secundario ${foco} ${
    comErro ? 'border-red-400' : 'border-borda-forte'
  }`

export function Checkin({ userId }: { userId: string }) {
  const navigate = useNavigate()
  const [carregamento, setCarregamento] = useState<'carregando' | 'pronto' | 'erro'>('carregando')
  const [erroCarregar, setErroCarregar] = useState('')
  const [campos, setCampos] = useState<CamposCheckin>(VAZIO)
  const [erros, setErros] = useState<ErrosCheckin>({})
  const [salvando, setSalvando] = useState(false)
  const [erroSalvar, setErroSalvar] = useState('')

  const refs: Record<keyof CamposCheckin, RefObject<HTMLInputElement | HTMLButtonElement | null>> = {
    peso: useRef<HTMLInputElement>(null),
    sono: useRef<HTMLInputElement>(null),
    energia: useRef<HTMLButtonElement>(null),
    cintura: useRef<HTMLInputElement>(null),
    exercicio: useRef<HTMLInputElement>(null),
  }

  // Ao abrir: se já houver check-in hoje, preenche os campos para edição.
  useEffect(() => {
    let ativo = true
    buscarCheckinDeHoje(userId)
      .then((existente) => {
        if (!ativo) return
        if (existente) {
          setCampos({
            peso: decimalParaTexto(existente.pesoKg),
            sono: decimalParaTexto(existente.sonoH),
            energia: existente.energia,
            cintura: existente.cinturaCm === null ? '' : decimalParaTexto(existente.cinturaCm),
            exercicio: String(existente.exercicioKcal),
          })
        }
        setCarregamento('pronto')
      })
      .catch((e: unknown) => {
        if (!ativo) return
        setErroCarregar(e instanceof Error ? e.message : String(e))
        setCarregamento('erro')
      })
    return () => {
      ativo = false
    }
  }, [userId])

  function mudar<K extends keyof CamposCheckin>(campo: K, valor: CamposCheckin[K]) {
    setCampos((c) => ({ ...c, [campo]: valor }))
    // Ao corrigir um campo, a mensagem de erro dele some.
    setErros(({ [campo]: _removido, ...resto }) => resto)
  }

  function ajustarPeso(delta: number) {
    const atual = lerDecimal(campos.peso)
    if (atual === null || Number.isNaN(atual)) return
    mudar('peso', decimalParaTexto(Math.round((atual + delta) * 10) / 10))
  }

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setErroSalvar('')

    const resultado = validarCheckin(campos)
    if (!resultado.ok) {
      setErros(resultado.erros)
      const primeiro = ORDEM_DOS_CAMPOS.find((c) => resultado.erros[c])
      if (primeiro) refs[primeiro].current?.focus()
      return
    }

    setSalvando(true)
    try {
      await salvarCheckinDeHoje(userId, resultado.valores)
      navigate('/')
    } catch (e) {
      setErroSalvar(e instanceof Error ? e.message : String(e))
      setSalvando(false)
    }
  }

  const totalErros = Object.keys(erros).length
  const pesoValido = !Number.isNaN(lerDecimal(campos.peso) ?? NaN)

  return (
    <div className="flex flex-col gap-3">
      <header>
        <p className="text-sm text-secundario">{dataPorExtenso()}</p>
        <h1 className="mt-0.5 font-titulo text-[28px] leading-tight font-bold">Check-in</h1>
      </header>

      {carregamento === 'carregando' && (
        <p role="status" className="py-10 text-center text-secundario">
          Carregando…
        </p>
      )}

      {carregamento === 'erro' && (
        <section role="alert" className={`${cartao} flex flex-col gap-1`}>
          <h2 className="font-bold">Não deu para carregar o check-in de hoje</h2>
          <p className="text-sm break-words text-secundario">Motivo: {erroCarregar}</p>
        </section>
      )}

      {carregamento === 'pronto' && (
        <form noValidate onSubmit={salvar} className="flex flex-col gap-3">
          {/* Resumo dos erros: o leitor de tela anuncia quando aparece. */}
          <div role="alert">
            {totalErros > 0 && (
              <p className="rounded-xl border border-red-400 bg-cartao px-4 py-3 text-sm text-red-300">
                Corrija {totalErros === 1 ? '1 campo' : `${totalErros} campos`} antes de salvar.
              </p>
            )}
          </div>

          <div className={`${cartao} flex flex-col gap-4`}>
            <Campo id="peso" rotulo="Peso ao acordar (kg)" erro={erros.peso}>
              <div className="grid grid-cols-[48px_minmax(0,1fr)_48px] gap-2">
                <BotaoAjuste rotulo="Diminuir 0,1 kg" desligado={!pesoValido} onClick={() => ajustarPeso(-0.1)}>
                  −
                </BotaoAjuste>
                <input
                  id="peso"
                  ref={refs.peso as RefObject<HTMLInputElement>}
                  inputMode="decimal"
                  autoComplete="off"
                  value={campos.peso}
                  onChange={(e) => mudar('peso', e.target.value)}
                  aria-invalid={!!erros.peso}
                  aria-describedby={erros.peso ? 'peso-erro' : undefined}
                  className={`${estiloCampo(!!erros.peso)} font-titulo text-[22px] font-semibold`}
                />
                <BotaoAjuste rotulo="Aumentar 0,1 kg" desligado={!pesoValido} onClick={() => ajustarPeso(0.1)}>
                  +
                </BotaoAjuste>
              </div>
            </Campo>

            <Campo id="sono" rotulo="Sono (horas)" erro={erros.sono}>
              <input
                id="sono"
                ref={refs.sono as RefObject<HTMLInputElement>}
                inputMode="decimal"
                autoComplete="off"
                value={campos.sono}
                onChange={(e) => mudar('sono', e.target.value)}
                aria-invalid={!!erros.sono}
                aria-describedby={erros.sono ? 'sono-erro' : undefined}
                className={`${estiloCampo(!!erros.sono)} font-titulo text-[22px] font-semibold`}
              />
            </Campo>

            <fieldset
              className="flex flex-col gap-1.5"
              aria-invalid={!!erros.energia}
              aria-describedby={erros.energia ? 'energia-erro' : undefined}
            >
              <legend className="mb-1.5 text-sm font-semibold">Energia hoje</legend>
              <div className="grid grid-cols-5 gap-1.5">
                {[1, 2, 3, 4, 5].map((n) => {
                  const escolhido = campos.energia === n
                  return (
                    <button
                      key={n}
                      type="button"
                      ref={n === 1 ? (refs.energia as RefObject<HTMLButtonElement>) : undefined}
                      aria-pressed={escolhido}
                      aria-label={`Energia ${n} de 5`}
                      onClick={() => mudar('energia', n)}
                      className={`h-12 rounded-xl font-titulo text-xl font-semibold ${foco} ${
                        escolhido
                          ? 'bg-destaque text-fundo'
                          : `border bg-elevado text-texto hover:border-secundario ${
                              erros.energia ? 'border-red-400' : 'border-borda-forte'
                            }`
                      }`}
                    >
                      {n}
                    </button>
                  )
                })}
              </div>
              <div className="flex justify-between text-xs text-secundario" aria-hidden="true">
                <span>Esgotado</span>
                <span>Ótimo</span>
              </div>
              <MensagemErro id="energia-erro" erro={erros.energia} />
            </fieldset>

            <Campo
              id="cintura"
              rotulo={
                <span className="flex justify-between">
                  Cintura no umbigo (cm)
                  <span className="font-medium text-secundario">semanal · opcional</span>
                </span>
              }
              erro={erros.cintura}
            >
              <input
                id="cintura"
                ref={refs.cintura as RefObject<HTMLInputElement>}
                inputMode="decimal"
                autoComplete="off"
                placeholder="Toda segunda-feira"
                value={campos.cintura}
                onChange={(e) => mudar('cintura', e.target.value)}
                aria-invalid={!!erros.cintura}
                aria-describedby={erros.cintura ? 'cintura-erro' : undefined}
                className={`${estiloCampo(!!erros.cintura)} text-base`}
              />
            </Campo>
          </div>

          <div className={`${cartao} py-3.5`}>
            <Campo
              id="exercicio"
              rotulo={<span className="text-secundario">Gasto no exercício (kcal)</span>}
              erro={erros.exercicio}
              dica="Use 0 se não treinou hoje."
            >
              <input
                id="exercicio"
                ref={refs.exercicio as RefObject<HTMLInputElement>}
                inputMode="numeric"
                autoComplete="off"
                value={campos.exercicio}
                onChange={(e) => mudar('exercicio', e.target.value)}
                aria-invalid={!!erros.exercicio}
                aria-describedby={erros.exercicio ? 'exercicio-dica exercicio-erro' : 'exercicio-dica'}
                className={`${estiloCampo(!!erros.exercicio)} font-titulo text-[22px] font-semibold`}
              />
            </Campo>
          </div>

          {erroSalvar && (
            <p role="alert" className="rounded-xl border border-red-400 bg-cartao px-4 py-3 text-sm break-words text-red-300">
              Não deu para salvar: {erroSalvar}
            </p>
          )}

          <button
            type="submit"
            disabled={salvando}
            className={`min-h-[52px] rounded-[14px] bg-destaque text-base font-bold text-fundo hover:brightness-110 disabled:cursor-wait disabled:opacity-70 ${foco}`}
          >
            {salvando ? 'Salvando…' : 'Salvar check-in'}
          </button>
        </form>
      )}
    </div>
  )
}

function Campo({
  id,
  rotulo,
  erro,
  dica,
  children,
}: {
  id: string
  rotulo: ReactNode
  erro?: string
  dica?: string
  children: ReactNode
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold">
        {rotulo}
      </label>
      {children}
      {dica && (
        <p id={`${id}-dica`} className="text-xs text-secundario">
          {dica}
        </p>
      )}
      <MensagemErro id={`${id}-erro`} erro={erro} />
    </div>
  )
}

function MensagemErro({ id, erro }: { id: string; erro?: string }) {
  if (!erro) return null
  return (
    <p id={id} className="text-sm text-red-300">
      {erro}
    </p>
  )
}

function BotaoAjuste({
  rotulo,
  desligado,
  onClick,
  children,
}: {
  rotulo: string
  desligado: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={rotulo}
      disabled={desligado}
      onClick={onClick}
      className={`h-12 rounded-xl border border-borda-forte bg-elevado text-[22px] text-texto hover:border-secundario disabled:opacity-40 ${foco}`}
    >
      {children}
    </button>
  )
}
