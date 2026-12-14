import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import type { SerieFeita } from '../regras/progressao'
import { treinoDeHoje, type Treino } from '../regras/proximoTreino'
import { ultimaVezPorExercicio } from '../regras/ultimaVez'
import { diaISO } from '../util/datas'

export type SerieDeHoje = SerieFeita & { id: number }

export type ExercicioDoTreino = {
  id: number
  nome: string
  series: number
  repsMin: number
  repsMax: number
  observacao: string | null
  /** Séries do último dia (antes de hoje) em que fez este exercício; [] se nunca. */
  anterior: SerieFeita[]
  /** Séries já concluídas hoje (para retomar o treino). */
  feitasHoje: SerieDeHoje[]
}

export type DadosTreino = {
  treino: Treino
  /** Treino que a sequência indica para hoje (para destacar na troca A/B/C). */
  sugerido: Treino
  nome: string | null
  exercicios: ExercicioDoTreino[]
}

export type EstadoTreino =
  | { estado: 'carregando' }
  | { estado: 'erro'; mensagem: string }
  | { estado: 'pronto'; dados: DadosTreino }

const numeroOuNull = (v: unknown) => (v === null || v === undefined ? null : Number(v))

/** Busca o treino a mostrar (o escolhido, ou o da sequência) com programa e histórico. */
async function buscarTreino(userId: string, escolhido: Treino | null): Promise<DadosTreino> {
  const hoje = diaISO()

  const ultimo = await supabase
    .from('series')
    .select('treino, dia')
    .eq('user_id', userId)
    .order('dia', { ascending: false })
    .order('id', { ascending: false })
    .limit(1)
    .maybeSingle()
  if (ultimo.error) throw new Error(ultimo.error.message)

  const sugerido = treinoDeHoje(
    ultimo.data ? { treino: ultimo.data.treino as Treino, dia: ultimo.data.dia } : null,
    hoje,
  )
  const treino = escolhido ?? sugerido

  const [nome, programa, deHoje] = await Promise.all([
    supabase.from('treinos').select('nome').eq('user_id', userId).eq('treino', treino).maybeSingle(),
    supabase
      .from('programa')
      .select('id, exercicio, series, reps_min, reps_max, observacao')
      .eq('user_id', userId)
      .eq('treino', treino)
      .order('ordem'),
    supabase
      .from('series')
      .select('id, exercicio, serie, carga_kg, reps')
      .eq('user_id', userId)
      .eq('treino', treino)
      .eq('dia', hoje)
      .order('serie'),
  ])
  const erro = nome.error ?? programa.error ?? deHoje.error
  if (erro) throw new Error(erro.message)

  const nomesDosExercicios = (programa.data ?? []).map((p) => p.exercicio)

  // Histórico antes de hoje, só desses exercícios (os mais recentes primeiro).
  let historico: { exercicio: string; dia: string; serie: number; carga_kg: unknown; reps: unknown }[] = []
  if (nomesDosExercicios.length > 0) {
    const r = await supabase
      .from('series')
      .select('exercicio, dia, serie, carga_kg, reps')
      .eq('user_id', userId)
      .in('exercicio', nomesDosExercicios)
      .lt('dia', hoje)
      .order('dia', { ascending: false })
      .limit(500)
    if (r.error) throw new Error(r.error.message)
    historico = r.data ?? []
  }

  const ultimaVez = ultimaVezPorExercicio(
    historico.map((h) => ({
      exercicio: h.exercicio,
      dia: h.dia,
      serie: Number(h.serie),
      cargaKg: numeroOuNull(h.carga_kg),
      reps: numeroOuNull(h.reps),
    })),
  )

  return {
    treino,
    sugerido,
    nome: nome.data?.nome ?? null,
    exercicios: (programa.data ?? []).map((p) => ({
      id: p.id,
      nome: p.exercicio,
      series: Number(p.series),
      repsMin: Number(p.reps_min),
      repsMax: Number(p.reps_max),
      observacao: p.observacao,
      anterior: ultimaVez.get(p.exercicio) ?? [],
      feitasHoje: (deHoje.data ?? [])
        .filter((s) => s.exercicio === p.exercicio)
        .map((s) => ({
          id: s.id,
          serie: Number(s.serie),
          cargaKg: numeroOuNull(s.carga_kg),
          reps: numeroOuNull(s.reps),
        })),
    })),
  }
}

/** Grava uma série concluída hoje e devolve o id dela. */
export async function concluirSerie(
  userId: string,
  s: { treino: Treino; exercicio: string; serie: number; cargaKg: number | null; reps: number },
): Promise<number> {
  const { data, error } = await supabase
    .from('series')
    .insert({
      user_id: userId,
      dia: diaISO(),
      treino: s.treino,
      exercicio: s.exercicio,
      serie: s.serie,
      carga_kg: s.cargaKg,
      reps: s.reps,
    })
    .select('id')
    .single()
  if (error) throw new Error(error.message)
  return data.id
}

/** Apaga uma série (ao desmarcar o ✓). */
export async function desfazerSerie(id: number): Promise<void> {
  const { error } = await supabase.from('series').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

/** Dados da tela Treino; trocar `escolhido` busca outro treino. */
export function useDadosTreino(userId: string, escolhido: Treino | null) {
  const [resultado, setResultado] = useState<EstadoTreino>({ estado: 'carregando' })
  const [tentativa, setTentativa] = useState(0)

  useEffect(() => {
    let ativo = true
    buscarTreino(userId, escolhido)
      .then((dados) => ativo && setResultado({ estado: 'pronto', dados }))
      .catch((e: unknown) =>
        ativo && setResultado({ estado: 'erro', mensagem: e instanceof Error ? e.message : String(e) }),
      )
    return () => {
      ativo = false
    }
  }, [userId, escolhido, tentativa])

  const tentarDeNovo = useCallback(() => {
    setResultado({ estado: 'carregando' })
    setTentativa((t) => t + 1)
  }, [])

  return { ...resultado, tentarDeNovo }
}
