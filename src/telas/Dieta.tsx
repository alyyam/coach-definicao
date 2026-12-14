import { useEffect, useState } from 'react'
import { useDadosHoje, type DadosHoje } from '../dados/useDadosHoje'
import { buscarRefeicoesFeitasHoje, marcarRefeicao } from '../dados/refeicoes'
import { ajustarCardapio, type IdRefeicao, type Refeicao } from '../regras/cardapio'
import { explicarMeta, metaDoDia } from '../regras/metaDoDia'

// Visual: docs/design/Cardapio.html

const numero = (n: number) => n.toLocaleString('pt-BR')
/** Gramas com até uma casa decimal: 58.7 → "58,7"; 197 → "197". */
const gramas = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 1 })
const foco = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-destaque'
const cartao = 'rounded-[20px] border border-borda bg-cartao'

const EQUIVALENCIAS_PROTEINA = [
  '150 g frango cozido',
  '200 g peixe branco',
  '3 ovos + 200 g claras',
  '350 g cottage',
  '1 lata grande de atum',
]

type Feitas =
  | { estado: 'carregando' }
  | { estado: 'erro'; mensagem: string }
  | { estado: 'pronto'; ids: Set<IdRefeicao> }

const mensagemDe = (e: unknown) => (e instanceof Error ? e.message : String(e))

export function Dieta({ userId }: { userId: string }) {
  // Mesma meta da tela Hoje: mesmas buscas, mesma conta.
  const hoje = useDadosHoje(userId)
  const [feitas, setFeitas] = useState<Feitas>({ estado: 'carregando' })
  const [tentativa, setTentativa] = useState(0)

  useEffect(() => {
    let ativo = true
    buscarRefeicoesFeitasHoje(userId)
      .then((ids) => ativo && setFeitas({ estado: 'pronto', ids }))
      .catch((e: unknown) => ativo && setFeitas({ estado: 'erro', mensagem: mensagemDe(e) }))
    return () => {
      ativo = false
    }
  }, [userId, tentativa])

  function tentarDeNovo() {
    hoje.tentarDeNovo()
    setFeitas({ estado: 'carregando' })
    setTentativa((t) => t + 1)
  }

  const carregando = hoje.estado === 'carregando' || feitas.estado === 'carregando'
  const erro = hoje.estado === 'erro' ? hoje.mensagem : feitas.estado === 'erro' ? feitas.mensagem : null

  return (
    <div className="flex flex-col gap-3">
      {hoje.estado !== 'pronto' && (
        <h1 className="font-titulo text-[28px] leading-tight font-bold">Cardápio de hoje</h1>
      )}

      {carregando && !erro && (
        <p role="status" className="py-10 text-center text-secundario">
          Carregando…
        </p>
      )}

      {erro && (
        <section role="alert" className={`${cartao} flex flex-col gap-1 p-[18px]`}>
          <h2 className="font-bold">Não deu para carregar o cardápio</h2>
          <p className="text-sm break-words text-secundario">Motivo: {erro}</p>
          <BotaoTentarDeNovo onClick={tentarDeNovo} />
        </section>
      )}

      {hoje.estado === 'sem-configuracao' && (
        <section role="alert" className={`${cartao} flex flex-col gap-1 p-[18px]`}>
          <h2 className="font-bold">Sua configuração ainda não foi criada</h2>
          <p className="text-sm text-secundario">
            Sem ela não dá para calcular a meta do dia nem ajustar o cardápio.
          </p>
          <BotaoTentarDeNovo onClick={tentarDeNovo} />
        </section>
      )}

      {hoje.estado === 'pronto' && feitas.estado === 'pronto' && (
        <Conteudo userId={userId} dados={hoje.dados} feitasIniciais={feitas.ids} />
      )}
    </div>
  )
}

function BotaoTentarDeNovo({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`mt-3 min-h-11 self-start rounded-xl border border-destaque px-4 font-semibold text-destaque hover:bg-elevado ${foco}`}
    >
      Tentar de novo
    </button>
  )
}

function Conteudo({
  userId,
  dados,
  feitasIniciais,
}: {
  userId: string
  dados: DadosHoje
  feitasIniciais: Set<IdRefeicao>
}) {
  const [feitas, setFeitas] = useState(feitasIniciais)
  const [ocupada, setOcupada] = useState<IdRefeicao | null>(null)
  const [erroMarcar, setErroMarcar] = useState('')

  const meta = metaDoDia(dados.config, dados.exercicioKcal)
  const cardapio = ajustarCardapio(meta.kcal)
  // Só conta o que está no cardápio de hoje (ex.: uma ceia marcada antes de a meta mudar não conta).
  const refeicoesFeitas = cardapio.refeicoes.filter((r) => feitas.has(r.id))
  const proteinaFeita = Math.round(refeicoesFeitas.reduce((t, r) => t + r.proteinaG, 0) * 10) / 10
  // 165 g é o MÍNIMO do plano (165–190 g), não um teto: passar dele está ok.
  const minimoProteina = meta.proteinaG
  const minimoAtingido = proteinaFeita >= minimoProteina
  const pct = Math.min(100, Math.round((proteinaFeita / minimoProteina) * 100))

  async function alternar(r: Refeicao) {
    const marcar = !feitas.has(r.id)
    setOcupada(r.id)
    setErroMarcar('')
    try {
      await marcarRefeicao(userId, r.id, marcar)
      setFeitas((atual) => {
        const nova = new Set(atual)
        if (marcar) nova.add(r.id)
        else nova.delete(r.id)
        return nova
      })
    } catch (e) {
      setErroMarcar(`Não deu para ${marcar ? 'marcar' : 'desmarcar'} ${r.nome}: ${mensagemDe(e)}`)
    } finally {
      setOcupada(null)
    }
  }

  return (
    <>
      <header>
        <p className="text-sm text-secundario">Meta do dia · {numero(meta.kcal)} kcal</p>
        <h1 className="mt-0.5 font-titulo text-[28px] leading-tight font-bold">Cardápio de hoje</h1>
      </header>

      <section aria-labelledby="feito-titulo" className={`${cartao} flex flex-col gap-2.5 px-[18px] py-4`}>
        <div className="flex items-baseline justify-between gap-2">
          <h2 id="feito-titulo" className="font-bold">
            {refeicoesFeitas.length} de {cardapio.refeicoes.length} refeições
          </h2>
          <p className="text-sm text-secundario">
            Proteína <strong className="text-texto">{gramas(proteinaFeita)} g</strong> · mínimo de{' '}
            {gramas(minimoProteina)} g
          </p>
        </div>
        <div
          role="progressbar"
          aria-label="Proteína do dia"
          aria-valuemin={0}
          aria-valuemax={minimoProteina}
          aria-valuenow={Math.min(proteinaFeita, minimoProteina)}
          aria-valuetext={`${gramas(proteinaFeita)} gramas, ${
            minimoAtingido ? 'mínimo atingido' : `mínimo de ${gramas(minimoProteina)}`
          }`}
          className="h-2.5 overflow-hidden rounded-full bg-borda-forte"
        >
          <div className="h-full rounded-full bg-destaque" style={{ width: `${pct}%` }} />
        </div>
        {minimoAtingido && <p className="text-[13px] font-semibold text-destaque">Mínimo atingido</p>}
        <p className="text-[13px] text-secundario">
          Cardápio ajustado: {numero(cardapio.totalKcal)} kcal · {explicarMeta(dados.config, dados.exercicioKcal)}
        </p>
        {cardapio.aviso && <p className="text-[13px] text-carbo">{cardapio.aviso}</p>}
      </section>

      {erroMarcar && (
        <p role="alert" className="rounded-xl border border-red-400 bg-cartao px-4 py-3 text-sm break-words text-red-300">
          {erroMarcar}
        </p>
      )}

      {cardapio.refeicoes.map((r) => {
        const feita = feitas.has(r.id)
        return (
          <section
            key={r.id}
            aria-labelledby={`refeicao-${r.id}`}
            className={`flex items-start gap-3 rounded-2xl border bg-cartao px-3.5 py-3 ${
              feita ? 'border-[#3a4a22]' : 'border-borda'
            }`}
          >
            <button
              type="button"
              aria-pressed={feita}
              aria-label={feita ? `Desmarcar ${r.nome}` : `Marcar como feito: ${r.nome}`}
              disabled={ocupada === r.id}
              onClick={() => alternar(r)}
              className={`flex size-11 flex-none items-center justify-center rounded-xl disabled:cursor-wait disabled:opacity-60 ${foco} ${
                feita ? 'bg-destaque text-fundo' : 'border border-borda-forte bg-elevado text-secundario hover:text-texto'
              }`}
            >
              <svg
                aria-hidden="true"
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12l5 5 9-10" />
              </svg>
            </button>
            <div className="min-w-0 flex-1">
              <div className="flex justify-between gap-2">
                <h2 id={`refeicao-${r.id}`} className="font-bold">
                  {r.nome}{' '}
                  {r.hora && <span className="text-[13px] font-medium text-secundario">{r.hora}</span>}
                </h2>
                <p className="text-[13px] font-semibold whitespace-nowrap">{gramas(r.proteinaG)} g prot.</p>
              </div>
              <p className="mt-1 text-[13px] leading-snug text-secundario">
                {r.itens.join(', ')} · {numero(r.kcal)} kcal
              </p>
              {r.nota && <p className="mt-1 text-xs text-carbo">{r.nota}</p>}
            </div>
          </section>
        )
      })}

      <section aria-labelledby="troca-titulo" className={`${cartao} flex flex-col gap-2.5 px-[18px] py-4`}>
        <h2 id="troca-titulo" className="font-bold">
          Trocar a proteína
        </h2>
        <p className="-mt-1 text-[13px] text-secundario">Cada opção dá cerca de 40–45 g de proteína</p>
        <ul className="flex flex-wrap gap-2">
          {EQUIVALENCIAS_PROTEINA.map((e) => (
            <li key={e} className="rounded-full border border-borda-forte bg-elevado px-3 py-2 text-sm">
              {e}
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
