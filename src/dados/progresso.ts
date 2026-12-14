import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { EXERCICIOS_PRINCIPAIS, maiorCargaPorDia, type CargaDoDia } from '../regras/forca'
import type { MedidaCintura, Pesagem } from '../regras/tendencia'
import { diaISO, somarDias } from '../util/datas'

export type Semanas = 4 | 12

export type DadosProgresso = {
  hoje: string
  /** Primeiro dia do período mostrado. */
  inicioPeriodo: string
  fase: string
  baseKcal: number
  /** Pesagens desde 2 semanas ANTES do período (aquecem a tendência e a variação semanal). */
  pesagens: Pesagem[]
  medidas: MedidaCintura[]
  /** Maior carga por dia, no período, para cada exercício principal. */
  forca: Map<string, CargaDoDia[]>
}

export type EstadoProgresso =
  | { estado: 'carregando' }
  | { estado: 'erro'; mensagem: string }
  | { estado: 'sem-configuracao' }
  | { estado: 'pronto'; dados: DadosProgresso }

async function buscarProgresso(userId: string, semanas: Semanas): Promise<EstadoProgresso> {
  const hoje = diaISO()
  const inicioPeriodo = somarDias(hoje, -(semanas * 7 - 1))
  const desde = somarDias(inicioPeriodo, -14)

  const [configuracao, checkins, series] = await Promise.all([
    supabase.from('configuracao').select('fase, base_kcal').eq('user_id', userId).maybeSingle(),
    supabase
      .from('checkins')
      .select('dia, peso_kg, cintura_cm')
      .eq('user_id', userId)
      .gte('dia', desde)
      .lte('dia', hoje)
      .order('dia'),
    supabase
      .from('series')
      .select('exercicio, dia, carga_kg')
      .eq('user_id', userId)
      .in('exercicio', [...EXERCICIOS_PRINCIPAIS])
      .gte('dia', inicioPeriodo)
      .lte('dia', hoje)
      .not('carga_kg', 'is', null),
  ])

  const erro = configuracao.error ?? checkins.error ?? series.error
  if (erro) return { estado: 'erro', mensagem: erro.message }
  if (!configuracao.data) return { estado: 'sem-configuracao' }

  const linhas = checkins.data ?? []
  return {
    estado: 'pronto',
    dados: {
      hoje,
      inicioPeriodo,
      fase: configuracao.data.fase,
      baseKcal: Number(configuracao.data.base_kcal),
      pesagens: linhas
        .filter((c) => c.peso_kg !== null)
        .map((c) => ({ dia: c.dia, pesoKg: Number(c.peso_kg) })),
      medidas: linhas
        .filter((c) => c.cintura_cm !== null)
        .map((c) => ({ dia: c.dia, cinturaCm: Number(c.cintura_cm) })),
      forca: maiorCargaPorDia(
        (series.data ?? []).map((s) => ({
          exercicio: s.exercicio,
          dia: s.dia,
          cargaKg: s.carga_kg === null ? null : Number(s.carga_kg),
        })),
      ),
    },
  }
}

/** Dados da tela Progresso para o período escolhido. */
export function useDadosProgresso(userId: string, semanas: Semanas) {
  const [tentativa, setTentativa] = useState(0)
  // Cada busca é marcada com o período e a tentativa: ao trocar de período,
  // a tela mostra "Carregando…" em vez dos números do período anterior.
  const chave = `${userId}:${semanas}:${tentativa}`
  const [resultado, setResultado] = useState<{ chave: string; valor: EstadoProgresso } | null>(null)

  useEffect(() => {
    let ativo = true
    buscarProgresso(userId, semanas)
      .then((valor) => ativo && setResultado({ chave, valor }))
      .catch(
        (e: unknown) =>
          ativo &&
          setResultado({ chave, valor: { estado: 'erro', mensagem: e instanceof Error ? e.message : String(e) } }),
      )
    return () => {
      ativo = false
    }
  }, [userId, semanas, chave])

  const recarregar = useCallback(() => setTentativa((t) => t + 1), [])

  const estado: EstadoProgresso = resultado?.chave === chave ? resultado.valor : { estado: 'carregando' }
  return { ...estado, recarregar }
}
