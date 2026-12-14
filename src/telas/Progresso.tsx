import { useState, type ReactNode } from 'react'
import { GraficoPeso, type PontoPeso } from '../componentes/GraficoPeso'
import { TrocarSenha } from '../componentes/TrocarSenha'
import { useDadosProgresso, type DadosProgresso, type Semanas } from '../dados/progresso'
import { supabase } from '../lib/supabase'
import { rotuloDaFase } from '../regras/fases'
import { EXERCICIOS_PRINCIPAIS, variacaoForca } from '../regras/forca'
import { sugerirAjuste, tendencia, variacaoCintura, variacaoSemanal } from '../regras/tendencia'
import { dataCurta, diasEntre } from '../util/datas'
import { comSinal, umaCasa } from '../util/numeros'

// Visual: docs/design/Progresso.html

const foco = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-destaque'
const cartao = 'rounded-[20px] border border-borda bg-cartao'
const DIAS_MINIMOS_GRAFICO = 14

const ROTULO_CURTO: Record<(typeof EXERCICIOS_PRINCIPAIS)[number], string> = {
  'Supino reto (barra ou halteres)': 'supino',
  'Leg press': 'leg press',
  'Puxada frontal ou barra fixa': 'puxada',
}

const kg = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 2 })

export function Progresso({ userId, email }: { userId: string; email: string | undefined }) {
  const [semanas, setSemanas] = useState<Semanas>(4)
  const progresso = useDadosProgresso(userId, semanas)

  return (
    <div className="flex flex-col gap-3">
      <header>
        <p className="min-h-5 text-sm text-secundario">
          {progresso.estado === 'pronto' ? rotuloDaFase(progresso.dados.fase) : ''}
        </p>
        <h1 className="mt-0.5 font-titulo text-[28px] leading-tight font-bold">Progresso</h1>
      </header>

      <div role="group" aria-label="Período" className={`${cartao} grid grid-cols-2 gap-1 rounded-[14px] p-1`}>
        {([4, 12] as const).map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={semanas === s}
            onClick={() => setSemanas(s)}
            className={`min-h-11 rounded-[10px] text-sm ${foco} ${
              semanas === s ? 'bg-borda-forte font-semibold text-texto' : 'font-medium text-secundario hover:text-texto'
            }`}
          >
            {s} semanas
          </button>
        ))}
      </div>

      {progresso.estado === 'carregando' && (
        <p role="status" className="py-10 text-center text-secundario">
          Carregando…
        </p>
      )}

      {progresso.estado === 'erro' && (
        <Aviso titulo="Não deu para carregar o progresso" onTentar={progresso.recarregar}>
          Motivo: {progresso.mensagem}
        </Aviso>
      )}

      {progresso.estado === 'sem-configuracao' && (
        <Aviso titulo="Sua configuração ainda não foi criada" onTentar={progresso.recarregar}>
          Sem ela não dá para sugerir o ajuste da base.
        </Aviso>
      )}

      {progresso.estado === 'pronto' && <Conteudo dados={progresso.dados} semanas={semanas} />}

      <TrocarSenha email={email ?? ''} />

      {/* Provisório: nenhum mockup tem o "Sair"; fica aqui até decidirmos o lugar. */}
      <div className="mt-4 flex flex-col gap-2 border-t border-borda pt-4">
        <p className="text-sm text-secundario">Você entrou como {email}</p>
        <button
          type="button"
          onClick={() => supabase.auth.signOut()}
          className={`min-h-11 self-start rounded-xl border border-borda-forte px-4 text-sm font-semibold text-texto hover:bg-elevado ${foco}`}
        >
          Sair
        </button>
      </div>
    </div>
  )
}

function Aviso({ titulo, onTentar, children }: { titulo: string; onTentar: () => void; children: ReactNode }) {
  return (
    <section role="alert" className={`${cartao} flex flex-col gap-1 p-[18px]`}>
      <h2 className="font-bold">{titulo}</h2>
      <p className="text-sm break-words text-secundario">{children}</p>
      <button
        type="button"
        onClick={onTentar}
        className={`mt-3 min-h-11 self-start rounded-xl border border-destaque px-4 font-semibold text-destaque hover:bg-elevado ${foco}`}
      >
        Tentar de novo
      </button>
    </section>
  )
}

function Conteudo({ dados, semanas }: { dados: DadosProgresso; semanas: Semanas }) {
  const [verTabela, setVerTabela] = useState(false)

  // Tendência calculada com as 2 semanas extras, depois recortada para o período.
  const tendenciaPorDia = new Map(tendencia(dados.pesagens).map((t) => [t.dia, t.tendenciaKg]))
  const pontos: PontoPeso[] = dados.pesagens
    .filter((p) => p.dia >= dados.inicioPeriodo)
    .map((p) => ({ ...p, tendenciaKg: tendenciaPorDia.get(p.dia) as number }))

  const primeiro = pontos[0]
  const ultimo = pontos.at(-1)
  const diasDeDados = primeiro ? diasEntre(primeiro.dia, dados.hoje) + 1 : 0
  const temGrafico = pontos.length >= 2 && diasDeDados >= DIAS_MINIMOS_GRAFICO

  const pesos = pontos.map((p) => p.pesoKg)
  const descricao =
    primeiro && ultimo
      ? `Peso diário entre ${umaCasa(Math.min(...pesos))} e ${umaCasa(Math.max(...pesos))} kg nas últimas ${semanas} semanas; a tendência foi de ${umaCasa(primeiro.tendenciaKg)} para ${umaCasa(ultimo.tendenciaKg)} kg.`
      : ''

  const ajuste = sugerirAjuste({
    variacaoKgSemana: variacaoSemanal(dados.pesagens, dados.hoje),
    variacaoCinturaCm: variacaoCintura(dados.medidas, dados.hoje),
    baseKcal: dados.baseKcal,
  })
  const etiquetaDestacada = ajuste.acao === 'manter' || ajuste.acao === 'recomposicao'
  const mexeNaBase = ajuste.acao === 'tirar' || ajuste.acao === 'somar'

  const medidasDoPeriodo = dados.medidas.filter((m) => m.dia >= dados.inicioPeriodo)
  const variacaoCinturaPeriodo =
    medidasDoPeriodo.length >= 2 ? medidasDoPeriodo.at(-1)!.cinturaCm - medidasDoPeriodo[0].cinturaCm : null

  return (
    <>
      <section aria-labelledby="peso-titulo" className={`${cartao} flex flex-col gap-2.5 p-[18px]`}>
        <div className="flex items-end justify-between gap-2">
          <div>
            <h2 id="peso-titulo" className="text-sm font-semibold text-secundario">
              Peso · tendência
            </h2>
            <p className="mt-0.5 font-titulo text-[28px] font-bold">{ultimo ? `${umaCasa(ultimo.tendenciaKg)} kg` : '—'}</p>
          </div>
          {temGrafico && primeiro && ultimo && (
            <p className="text-sm font-semibold text-destaque">
              {comSinal(ultimo.tendenciaKg - primeiro.tendenciaKg)} kg em {semanas} sem
            </p>
          )}
        </div>

        {temGrafico ? (
          <>
            <GraficoPeso pontos={pontos} inicio={dados.inicioPeriodo} fim={dados.hoje} descricao={descricao} />
            <div className="flex items-center justify-between gap-2 text-xs text-secundario">
              <span className="flex gap-3" aria-hidden="true">
                <span className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-ponto-grafico" /> pesagem diária
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-[3px] w-3.5 rounded-full bg-destaque" /> tendência
                </span>
              </span>
              <button
                type="button"
                aria-expanded={verTabela}
                aria-controls="tabela-peso"
                onClick={() => setVerTabela((v) => !v)}
                className={`flex min-h-11 items-center rounded-lg px-1 text-sm font-semibold text-destaque hover:text-destaque-claro ${foco}`}
              >
                {verTabela ? 'Esconder tabela' : 'Ver tabela'}
              </button>
            </div>
            {verTabela && <TabelaPeso id="tabela-peso" pontos={pontos} />}
          </>
        ) : (
          <p className="rounded-xl bg-elevado px-3 py-2.5 text-sm leading-snug text-secundario">
            {pontos.length === 0
              ? `Nenhuma pesagem nas últimas ${semanas} semanas. Registre o peso na aba Check-in.`
              : `Ainda há poucos dados para o gráfico: ele aparece com pelo menos 2 semanas de pesagens. Você tem ${pontos.length} ${pontos.length === 1 ? 'pesagem' : 'pesagens'} em ${diasDeDados} ${diasDeDados === 1 ? 'dia' : 'dias'}.`}
          </p>
        )}
      </section>

      <section aria-labelledby="ajuste-titulo" className={`${cartao} flex flex-col gap-1.5 px-[18px] py-4`}>
        <div className="flex items-center justify-between gap-2">
          <h2 id="ajuste-titulo" className="font-bold">
            Ajuste da semana
          </h2>
          <span
            className={`rounded-full px-2.5 py-1 text-right text-[13px] font-bold ${
              etiquetaDestacada ? 'bg-destaque text-fundo' : 'border border-borda-forte bg-elevado text-texto'
            }`}
          >
            {ajuste.titulo}
          </span>
        </div>
        <p className="text-sm leading-relaxed text-[#c9cfd8]">{ajuste.motivo}</p>
        {mexeNaBase && <p className="text-xs text-secundario">É só uma sugestão: o app não muda a base sozinho.</p>}
      </section>

      <div className="grid grid-cols-2 gap-3">
        <CartaoPequeno
          id="cintura"
          titulo="Cintura"
          valor={variacaoCinturaPeriodo === null ? '—' : `${comSinal(variacaoCinturaPeriodo)} cm`}
          detalhe={variacaoCinturaPeriodo === null ? 'medidas insuficientes' : `em ${semanas} semanas`}
        />
        {EXERCICIOS_PRINCIPAIS.map((exercicio) => {
          const v = variacaoForca(dados.forca.get(exercicio) ?? [])
          return (
            <CartaoPequeno
              key={exercicio}
              id={`forca-${ROTULO_CURTO[exercicio].replace(' ', '-')}`}
              titulo={`Força · ${ROTULO_CURTO[exercicio]}`}
              valor={v ? `${comSinal(v.variacaoKg)} kg` : '—'}
              detalhe={v ? `${kg(v.inicioKg)} → ${kg(v.fimKg)} kg` : 'sem registros no período'}
            />
          )
        })}
      </div>
    </>
  )
}

function CartaoPequeno({ id, titulo, valor, detalhe }: { id: string; titulo: string; valor: string; detalhe: string }) {
  return (
    <section aria-labelledby={id} className={`${cartao} px-4 py-3.5`}>
      <h2 id={id} className="text-[13px] font-semibold text-secundario">
        {titulo}
      </h2>
      <p className="mt-1 font-titulo text-[22px] font-bold">{valor}</p>
      <p className="mt-0.5 text-xs text-secundario">{detalhe}</p>
    </section>
  )
}

function TabelaPeso({ id, pontos }: { id: string; pontos: PontoPeso[] }) {
  return (
    <div
      id={id}
      tabIndex={0}
      role="region"
      aria-label="Tabela de peso"
      className={`max-h-72 overflow-y-auto rounded-xl border border-borda ${foco}`}
    >
      <table className="w-full text-sm">
        <caption className="sr-only">Peso diário e tendência, do mais recente para o mais antigo</caption>
        <thead className="sticky top-0 bg-elevado text-xs text-secundario">
          <tr>
            <th scope="col" className="px-3 py-2 text-left font-semibold">
              Dia
            </th>
            <th scope="col" className="px-3 py-2 text-right font-semibold">
              Peso (kg)
            </th>
            <th scope="col" className="px-3 py-2 text-right font-semibold">
              Tendência (kg)
            </th>
          </tr>
        </thead>
        <tbody>
          {[...pontos].reverse().map((p) => (
            <tr key={p.dia} className="border-t border-borda">
              <th scope="row" className="px-3 py-1.5 text-left font-normal text-secundario">
                {dataCurta(p.dia)}
              </th>
              <td className="px-3 py-1.5 text-right tabular-nums">{umaCasa(p.pesoKg)}</td>
              <td className="px-3 py-1.5 text-right tabular-nums">{umaCasa(p.tendenciaKg)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
