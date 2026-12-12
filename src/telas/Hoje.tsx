import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { useDadosHoje, type DadosHoje } from '../dados/useDadosHoje'
import { rotuloDaFase } from '../regras/fases'
import { explicarMeta, metaDoDia } from '../regras/metaDoDia'
import { dataPorExtenso } from '../util/datas'

// Visual: docs/design/Hoje.html

const numero = (n: number) => n.toLocaleString('pt-BR')
const PORCAO_PROTEINA_G = 40

const cartao = 'flex flex-col rounded-[20px] border border-borda bg-cartao p-[18px]'
const foco = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-destaque'

export function Hoje({ userId }: { userId: string }) {
  const hoje = useDadosHoje(userId)

  return (
    <div className="flex flex-col gap-3">
      <header className="flex items-end justify-between gap-3">
        <div>
          <p className="text-sm text-secundario">{dataPorExtenso()}</p>
          <h1 className="mt-0.5 font-titulo text-[32px] leading-tight font-bold">Hoje</h1>
        </div>
        {hoje.estado === 'pronto' && (
          <span className="rounded-full border border-borda-forte bg-elevado px-3 py-1.5 text-[13px] font-semibold text-destaque">
            {rotuloDaFase(hoje.dados.fase)}
          </span>
        )}
      </header>

      {hoje.estado === 'carregando' && (
        <p role="status" className="py-10 text-center text-secundario">
          Carregando…
        </p>
      )}

      {hoje.estado === 'erro' && (
        <Aviso titulo="Não deu para carregar seus dados">
          <p className="text-sm break-words text-secundario">Motivo: {hoje.mensagem}</p>
          <button
            type="button"
            onClick={hoje.tentarDeNovo}
            className={`mt-3 min-h-11 rounded-xl border border-destaque px-4 font-semibold text-destaque hover:bg-elevado ${foco}`}
          >
            Tentar de novo
          </button>
        </Aviso>
      )}

      {hoje.estado === 'sem-configuracao' && (
        <Aviso titulo="Sua configuração ainda não foi criada">
          <p className="text-sm text-secundario">
            Sem ela não dá para calcular a meta do dia. Crie a sua linha na tabela{' '}
            <strong className="text-texto">configuracao</strong> no Supabase e toque em Tentar de novo.
          </p>
          <button
            type="button"
            onClick={hoje.tentarDeNovo}
            className={`mt-3 min-h-11 rounded-xl border border-destaque px-4 font-semibold text-destaque hover:bg-elevado ${foco}`}
          >
            Tentar de novo
          </button>
        </Aviso>
      )}

      {hoje.estado === 'pronto' && <Conteudo dados={hoje.dados} />}
    </div>
  )
}

function Aviso({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section role="alert" className={`${cartao} gap-1`}>
      <h2 className="font-bold">{titulo}</h2>
      {children}
    </section>
  )
}

function Conteudo({ dados }: { dados: DadosHoje }) {
  const meta = metaDoDia(dados.config, dados.exercicioKcal)
  const porcoes = Math.round(meta.proteinaG / PORCAO_PROTEINA_G)
  const { treino, nome, numExercicios } = dados.proximo

  return (
    <>
      <section aria-labelledby="meta-titulo" className={`${cartao} gap-1.5`}>
        <h2 id="meta-titulo" className="text-sm font-semibold text-secundario">
          Meta do dia
        </h2>
        <p className="font-titulo text-[44px] leading-[1.05] font-bold">
          {numero(meta.kcal)} <span className="text-xl font-medium text-secundario">kcal</span>
        </p>
        <p className="text-[13px] text-secundario">{explicarMeta(dados.config, dados.exercicioKcal)}</p>

        <div className="mt-2 grid grid-cols-3 gap-2">
          <Link
            to="/dieta"
            aria-label={`Proteína: ${meta.proteinaG} gramas, cerca de ${porcoes} porções de ${PORCAO_PROTEINA_G} gramas. Ver equivalências`}
            className={`rounded-[14px] border border-[#3a4a22] bg-elevado px-3 py-2.5 ${foco}`}
          >
            <Macro cor="bg-proteina" nome="Proteína" gramas={meta.proteinaG} />
            <p className="text-xs text-destaque">
              ≈ {porcoes} × {PORCAO_PROTEINA_G} g ›
            </p>
          </Link>
          <div className="rounded-[14px] bg-elevado px-3 py-2.5">
            <Macro cor="bg-carbo" nome="Carbo" gramas={meta.carboidratoG} />
            <p className="text-xs text-secundario">sobe c/ treino</p>
          </div>
          <div className="rounded-[14px] bg-elevado px-3 py-2.5">
            <Macro cor="bg-gordura" nome="Gordura" gramas={meta.gorduraG} />
            <p className="text-xs text-secundario">fixa</p>
          </div>
        </div>

        <Link
          to="/dieta"
          className={`mt-1 flex min-h-11 items-center justify-center rounded-xl text-[15px] font-semibold text-destaque hover:text-destaque-claro ${foco}`}
        >
          Ver cardápio de hoje ›
        </Link>
      </section>

      <section aria-labelledby="treino-titulo" className={`${cartao} gap-3`}>
        <div>
          <h2 id="treino-titulo" className="text-lg font-bold">
            Treino {treino}
            {nome && ` · ${nome}`}
          </h2>
          <p className="mt-0.5 text-sm text-secundario">
            {numExercicios === 0
              ? 'Nenhum exercício cadastrado no programa'
              : `${numExercicios} ${numExercicios === 1 ? 'exercício' : 'exercícios'}`}
          </p>
        </div>
        <Link
          to="/treino"
          className={`flex min-h-12 items-center justify-center rounded-[14px] bg-destaque text-base font-bold text-fundo hover:brightness-110 ${foco}`}
        >
          Começar treino
        </Link>
      </section>

      <section
        aria-labelledby="checkin-titulo"
        className="flex items-center justify-between gap-3 rounded-[20px] border border-borda bg-cartao px-[18px] py-4"
      >
        <div>
          <h2 id="checkin-titulo" className="font-bold">
            Check-in de hoje
          </h2>
          <p className="mt-0.5 text-[13px] text-secundario">Peso, sono e energia · 20 s</p>
        </div>
        <Link
          to="/checkin"
          className={`flex min-h-11 items-center rounded-xl border border-destaque px-4 text-[15px] font-semibold text-destaque hover:bg-elevado ${foco}`}
        >
          Fazer
        </Link>
      </section>
    </>
  )
}

function Macro({ cor, nome, gramas }: { cor: string; nome: string; gramas: number }) {
  return (
    <>
      <p className="flex items-center gap-1.5 text-xs text-secundario">
        <span aria-hidden="true" className={`size-2 rounded-full ${cor}`} />
        {nome}
      </p>
      <p className="mt-0.5 font-titulo text-[22px] font-semibold">{numero(gramas)} g</p>
    </>
  )
}
