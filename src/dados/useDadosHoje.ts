import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import type { ConfigPlano } from '../regras/metaDoDia'
import { proximoTreino, type Treino } from '../regras/proximoTreino'
import { diaISO } from '../util/datas'

export type DadosHoje = {
  fase: string
  config: ConfigPlano
  /** Calorias do exercício no check-in de hoje; 0 se ainda não houver check-in. */
  exercicioKcal: number
  /** `nome` vem da tabela treinos; null se ainda não foi cadastrado. */
  proximo: { treino: Treino; nome: string | null; numExercicios: number }
}

export type EstadoHoje =
  | { estado: 'carregando' }
  | { estado: 'erro'; mensagem: string }
  | { estado: 'sem-configuracao' }
  | { estado: 'pronto'; dados: DadosHoje }

/** Busca no Supabase tudo o que a tela Hoje precisa. */
async function buscarDadosHoje(userId: string): Promise<EstadoHoje> {
  const hoje = diaISO()

  // As três primeiras buscas não dependem uma da outra: saem juntas.
  const [configuracao, checkin, ultimaSerie] = await Promise.all([
    supabase
      .from('configuracao')
      .select('fase, base_kcal, pct_exercicio, piso_kcal, proteina_g, gordura_g')
      .eq('user_id', userId)
      .maybeSingle(),
    supabase
      .from('checkins')
      .select('gasto_exercicio_kcal')
      .eq('user_id', userId)
      .eq('dia', hoje)
      .maybeSingle(),
    supabase
      .from('series')
      .select('treino')
      .eq('user_id', userId)
      .order('dia', { ascending: false })
      .order('id', { ascending: false })
      .limit(1)
      .maybeSingle(),
  ])

  const erro = configuracao.error ?? checkin.error ?? ultimaSerie.error
  if (erro) return { estado: 'erro', mensagem: erro.message }
  if (!configuracao.data) return { estado: 'sem-configuracao' }

  const treino = proximoTreino((ultimaSerie.data?.treino as Treino | undefined) ?? null)

  // Nome do treino e número de exercícios: também saem juntos.
  const [nomeDoTreino, programa] = await Promise.all([
    supabase
      .from('treinos')
      .select('nome')
      .eq('user_id', userId)
      .eq('treino', treino)
      .maybeSingle(),
    // Só conta as linhas do programa desse treino, sem baixá-las.
    supabase
      .from('programa')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('treino', treino),
  ])
  const erro2 = nomeDoTreino.error ?? programa.error
  if (erro2) return { estado: 'erro', mensagem: erro2.message }

  const c = configuracao.data
  return {
    estado: 'pronto',
    dados: {
      fase: c.fase,
      config: {
        baseKcal: Number(c.base_kcal),
        pctExercicio: Number(c.pct_exercicio),
        pisoKcal: Number(c.piso_kcal),
        proteinaG: Number(c.proteina_g),
        gorduraG: Number(c.gordura_g),
      },
      exercicioKcal: Number(checkin.data?.gasto_exercicio_kcal ?? 0),
      proximo: {
        treino,
        nome: nomeDoTreino.data?.nome ?? null,
        numExercicios: programa.count ?? 0,
      },
    },
  }
}

/** Dados da tela Hoje, com "carregando", "erro" e um jeito de tentar de novo. */
export function useDadosHoje(userId: string) {
  const [resultado, setResultado] = useState<EstadoHoje>({ estado: 'carregando' })
  const [tentativa, setTentativa] = useState(0)

  useEffect(() => {
    // Se a tela fechar antes da resposta chegar, ignora a resposta.
    let ativo = true
    buscarDadosHoje(userId)
      .then((r) => ativo && setResultado(r))
      .catch((e: unknown) =>
        ativo && setResultado({ estado: 'erro', mensagem: e instanceof Error ? e.message : String(e) }),
      )
    return () => {
      ativo = false
    }
  }, [userId, tentativa])

  const tentarDeNovo = useCallback(() => {
    setResultado({ estado: 'carregando' })
    setTentativa((t) => t + 1)
  }, [])

  return { ...resultado, tentarDeNovo }
}
