import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import {
  concluirSerie,
  desfazerSerie,
  useDadosTreino,
  type DadosTreino,
  type ExercicioDoTreino,
} from '../dados/treino'
import { avisoDeProgressao, cargaParaSubir, type SerieFeita } from '../regras/progressao'
import type { Treino as LetraTreino } from '../regras/proximoTreino'
import { validarSerie } from '../regras/validarSerie'

// Visual: docs/design/Treino.html

const foco = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-destaque'
const cartao = 'rounded-[20px] border border-borda bg-cartao'
const COLUNAS = 'grid grid-cols-[40px_minmax(0,1fr)_72px_60px_44px] gap-2'

const kg = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 2, useGrouping: false })
const textoSerie = (s: SerieFeita) =>
  s.cargaKg === null ? `${s.reps ?? '—'} reps` : `${kg(s.cargaKg)} × ${s.reps ?? '—'}`

/** Estado de uma linha (série) na tela. */
type Linha = { kg: string; reps: string; id: number | null; ocupado: boolean; erro: string }
type Linhas = Record<string, Linha>
const chave = (exercicioId: number, serie: number) => `${exercicioId}:${serie}`

/** Quantas linhas mostrar: as previstas, ou mais se hoje já foram feitas mais. */
const numeroDeLinhas = (ex: ExercicioDoTreino) =>
  Math.max(ex.series, ...ex.feitasHoje.map((s) => s.serie))

function linhasIniciais(dados: DadosTreino): Linhas {
  const linhas: Linhas = {}
  for (const ex of dados.exercicios) {
    const subir = cargaParaSubir(ex.anterior, ex.repsMax, ex.series)
    for (let n = 1; n <= numeroDeLinhas(ex); n++) {
      const feita = ex.feitasHoje.find((s) => s.serie === n)
      if (feita) {
        linhas[chave(ex.id, n)] = {
          kg: feita.cargaKg === null ? '' : kg(feita.cargaKg),
          reps: String(feita.reps ?? ''),
          id: feita.id,
          ocupado: false,
          erro: '',
        }
      } else {
        // Carga sugerida: a da progressão, senão a da mesma série da última vez.
        const sugestao =
          subir ?? ex.anterior.find((s) => s.serie === n)?.cargaKg ?? ex.anterior.at(-1)?.cargaKg ?? null
        linhas[chave(ex.id, n)] = { kg: sugestao === null ? '' : kg(sugestao), reps: '', id: null, ocupado: false, erro: '' }
      }
    }
  }
  return linhas
}

export function Treino({ userId }: { userId: string }) {
  const [escolhido, setEscolhido] = useState<LetraTreino | null>(null)
  const treino = useDadosTreino(userId, escolhido)

  return (
    <div className="flex flex-col gap-3">
      {treino.estado === 'carregando' && (
        <>
          <h1 className="font-titulo text-[28px] leading-tight font-bold">Treino</h1>
          <p role="status" className="py-10 text-center text-secundario">
            Carregando…
          </p>
        </>
      )}

      {treino.estado === 'erro' && (
        <>
          <h1 className="font-titulo text-[28px] leading-tight font-bold">Treino</h1>
          <section role="alert" className={`${cartao} flex flex-col gap-1 p-[18px]`}>
            <h2 className="font-bold">Não deu para carregar o treino</h2>
            <p className="text-sm break-words text-secundario">Motivo: {treino.mensagem}</p>
            <button
              type="button"
              onClick={treino.tentarDeNovo}
              className={`mt-3 min-h-11 self-start rounded-xl border border-destaque px-4 font-semibold text-destaque hover:bg-elevado ${foco}`}
            >
              Tentar de novo
            </button>
          </section>
        </>
      )}

      {treino.estado === 'pronto' && (
        // `key`: ao trocar de treino, os campos recomeçam do zero.
        <ConteudoTreino
          key={treino.dados.treino}
          userId={userId}
          dados={treino.dados}
          onTrocar={setEscolhido}
        />
      )}
    </div>
  )
}

function ConteudoTreino({
  userId,
  dados,
  onTrocar,
}: {
  userId: string
  dados: DadosTreino
  onTrocar: (t: LetraTreino) => void
}) {
  const navigate = useNavigate()
  const [linhas, setLinhas] = useState<Linhas>(() => linhasIniciais(dados))

  const exercicioTerminado = (ex: ExercicioDoTreino, ls: Linhas = linhas) =>
    Array.from({ length: numeroDeLinhas(ex) }, (_, i) => ls[chave(ex.id, i + 1)]).every((l) => l?.id !== null)

  const primeiroAberto = Math.max(0, dados.exercicios.findIndex((ex) => !exercicioTerminado(ex)))
  const [aberto, setAberto] = useState(primeiroAberto)

  function mudarLinha(k: string, mudancas: Partial<Linha>) {
    setLinhas((ls) => ({ ...ls, [k]: { ...ls[k], ...mudancas } }))
  }

  async function alternarSerie(ex: ExercicioDoTreino, n: number) {
    const k = chave(ex.id, n)
    const linha = linhas[k]

    // Já concluída: desfaz (apaga o registro).
    if (linha.id !== null) {
      mudarLinha(k, { ocupado: true, erro: '' })
      try {
        await desfazerSerie(linha.id)
        mudarLinha(k, { id: null, ocupado: false })
      } catch (e) {
        mudarLinha(k, { ocupado: false, erro: `Não deu para desfazer: ${e instanceof Error ? e.message : e}` })
      }
      return
    }

    const conferida = validarSerie(linha.kg, linha.reps)
    if (!conferida.ok) {
      mudarLinha(k, { erro: conferida.erro })
      return
    }

    mudarLinha(k, { ocupado: true, erro: '' })
    try {
      const id = await concluirSerie(userId, {
        treino: dados.treino,
        exercicio: ex.nome,
        serie: n,
        cargaKg: conferida.cargaKg,
        reps: conferida.reps,
      })
      setLinhas((ls) => {
        const novas = { ...ls, [k]: { ...ls[k], id, ocupado: false } }
        // Terminou o exercício? Abre o próximo.
        const indice = dados.exercicios.indexOf(ex)
        if (exercicioTerminado(ex, novas) && indice < dados.exercicios.length - 1) setAberto(indice + 1)
        return novas
      })
    } catch (e) {
      mudarLinha(k, { ocupado: false, erro: `Não deu para salvar: ${e instanceof Error ? e.message : e}` })
    }
  }

  const total = dados.exercicios.length

  return (
    <>
      <header>
        {total > 0 && (
          <p className="text-sm text-secundario">
            Exercício {aberto + 1} de {total}
          </p>
        )}
        <h1 className="mt-0.5 font-titulo text-[28px] leading-tight font-bold">Treino {dados.treino}</h1>
        {dados.nome && <p className="text-sm text-secundario">{dados.nome}</p>}
      </header>

      <div role="group" aria-label="Escolher treino" className="grid grid-cols-3 gap-2">
        {(['A', 'B', 'C'] as const).map((t) => {
          const atual = t === dados.treino
          return (
            <button
              key={t}
              type="button"
              aria-pressed={atual}
              aria-label={`Treino ${t}${t === dados.sugerido ? ', sugerido para hoje' : ''}`}
              onClick={() => !atual && onTrocar(t)}
              className={`min-h-11 rounded-xl font-titulo text-lg font-semibold ${foco} ${
                atual ? 'bg-destaque text-fundo' : 'border border-borda-forte bg-elevado text-texto hover:border-secundario'
              }`}
            >
              {t}
              {t === dados.sugerido && !atual && <span aria-hidden="true"> •</span>}
            </button>
          )
        })}
      </div>

      {total === 0 && (
        <section className={`${cartao} p-[18px]`}>
          <h2 className="font-bold">Nenhum exercício no programa</h2>
          <p className="mt-1 text-sm text-secundario">
            Cadastre os exercícios do Treino {dados.treino} na tabela programa do Supabase.
          </p>
        </section>
      )}

      {dados.exercicios.map((ex, i) =>
        i === aberto ? (
          <ExercicioAberto key={ex.id} ex={ex} linhas={linhas} onMudar={mudarLinha} onAlternar={alternarSerie} />
        ) : (
          <ExercicioFechado
            key={ex.id}
            ex={ex}
            feitas={Array.from({ length: numeroDeLinhas(ex) }, (_, j) => linhas[chave(ex.id, j + 1)]).filter(
              (l) => l?.id !== null,
            ).length}
            onAbrir={() => setAberto(i)}
          />
        ),
      )}

      <button
        type="button"
        onClick={() => navigate('/')}
        className={`min-h-12 rounded-[14px] border border-borda-forte bg-elevado text-base font-semibold text-texto hover:border-secundario ${foco}`}
      >
        Concluir treino
      </button>
    </>
  )
}

const faixa = (ex: ExercicioDoTreino) =>
  `${ex.series} × ${ex.repsMin === ex.repsMax ? ex.repsMin : `${ex.repsMin}–${ex.repsMax}`}`

function ExercicioFechado({ ex, feitas, onAbrir }: { ex: ExercicioDoTreino; feitas: number; onAbrir: () => void }) {
  // Resumo da última vez: a série mais pesada (empate: mais reps).
  const melhor = [...ex.anterior].sort(
    (a, b) => (b.cargaKg ?? 0) - (a.cargaKg ?? 0) || (b.reps ?? 0) - (a.reps ?? 0),
  )[0]
  const anterior = melhor
    ? melhor.cargaKg === null
      ? `anterior ${melhor.reps} reps`
      : `anterior ${kg(melhor.cargaKg)} kg × ${melhor.reps}`
    : 'anterior —'

  return (
    <button
      type="button"
      onClick={onAbrir}
      aria-expanded={false}
      className={`rounded-2xl border border-borda bg-cartao px-[18px] py-3.5 text-left hover:border-borda-forte ${foco}`}
    >
      <span className="flex items-baseline justify-between gap-2">
        <span className="font-bold">{ex.nome}</span>
        {feitas > 0 && (
          <span className="shrink-0 text-sm font-semibold text-destaque">
            ✓ {feitas}/{ex.series}
          </span>
        )}
      </span>
      <span className="mt-0.5 block text-sm text-secundario">
        {faixa(ex)} · {anterior}
      </span>
    </button>
  )
}

function ExercicioAberto({
  ex,
  linhas,
  onMudar,
  onAlternar,
}: {
  ex: ExercicioDoTreino
  linhas: Linhas
  onMudar: (k: string, m: Partial<Linha>) => void
  onAlternar: (ex: ExercicioDoTreino, n: number) => void
}) {
  const subir = cargaParaSubir(ex.anterior, ex.repsMax, ex.series)
  const tituloId = `ex-${ex.id}`

  return (
    <section aria-labelledby={tituloId} className={`${cartao} flex flex-col gap-2.5 p-[18px]`}>
      <div>
        <h2 id={tituloId} className="text-xl font-bold">
          {ex.nome}
        </h2>
        <p className="mt-0.5 text-sm text-secundario">
          {faixa(ex)}
          {ex.observacao && ` · ${ex.observacao}`}
        </p>
      </div>

      {subir !== null && (
        <p className="rounded-xl border border-[#4a6324] bg-[#22301a] px-3 py-2.5 text-sm leading-snug text-[#e4f7b8]">
          {avisoDeProgressao(subir, ex.repsMax)}
        </p>
      )}

      <div className={`${COLUNAS} pt-1 text-xs font-semibold text-secundario`} aria-hidden="true">
        <span className="text-center">Série</span>
        <span>Anterior</span>
        <span className="text-center">kg</span>
        <span className="text-center">Reps</span>
        <span />
      </div>

      {Array.from({ length: numeroDeLinhas(ex) }, (_, i) => i + 1).map((n) => {
        const k = chave(ex.id, n)
        const linha = linhas[k]
        const anterior = ex.anterior.find((s) => s.serie === n)
        const concluida = linha.id !== null
        const erroId = `${k}-erro`
        return (
          <div key={n}>
            <div className={`${COLUNAS} items-center rounded-xl py-1 ${concluida ? 'bg-[#1b2414]' : ''}`}>
              <span className="text-center font-titulo font-semibold">{n}</span>
              <span className="text-sm text-secundario">
                <span className="sr-only">Anterior: </span>
                {anterior ? textoSerie(anterior) : '—'}
              </span>
              <CampoSerie
                rotulo={`Série ${n}, carga em kg`}
                modo="decimal"
                valor={linha.kg}
                travado={concluida || linha.ocupado}
                erroId={linha.erro ? erroId : undefined}
                onChange={(v) => onMudar(k, { kg: v, erro: '' })}
              />
              <CampoSerie
                rotulo={`Série ${n}, repetições`}
                modo="numeric"
                valor={linha.reps}
                dica={String(ex.repsMax)}
                travado={concluida || linha.ocupado}
                erroId={linha.erro ? erroId : undefined}
                onChange={(v) => onMudar(k, { reps: v, erro: '' })}
              />
              <button
                type="button"
                aria-pressed={concluida}
                aria-label={concluida ? `Série ${n} concluída. Tocar para desfazer` : `Marcar série ${n} como concluída`}
                disabled={linha.ocupado}
                onClick={() => onAlternar(ex, n)}
                className={`flex size-11 items-center justify-center rounded-[10px] disabled:cursor-wait disabled:opacity-60 ${foco} ${
                  concluida ? 'bg-destaque text-fundo' : 'border border-borda-forte bg-elevado text-secundario hover:text-texto'
                }`}
              >
                <Check />
              </button>
            </div>
            {linha.erro && (
              <p id={erroId} role="alert" className="mt-1 pl-12 text-sm text-red-300">
                {linha.erro}
              </p>
            )}
          </div>
        )
      })}
    </section>
  )
}

function CampoSerie({
  rotulo,
  modo,
  valor,
  dica,
  travado,
  erroId,
  onChange,
}: {
  rotulo: string
  modo: 'decimal' | 'numeric'
  valor: string
  dica?: string
  travado: boolean
  erroId?: string
  onChange: (v: string) => void
}) {
  return (
    <input
      aria-label={rotulo}
      inputMode={modo}
      autoComplete="off"
      value={valor}
      placeholder={dica}
      readOnly={travado}
      aria-invalid={!!erroId}
      aria-describedby={erroId}
      onChange={(e) => onChange(e.target.value)}
      className={`h-11 w-full rounded-[10px] border bg-fundo text-center text-base text-texto placeholder:text-secundario read-only:opacity-80 ${foco} ${
        erroId ? 'border-red-400' : 'border-borda-forte'
      }`}
    />
  )
}

function Check(): ReactNode {
  return (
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
  )
}
