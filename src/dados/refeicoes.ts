import { supabase } from '../lib/supabase'
import type { IdRefeicao } from '../regras/cardapio'
import { diaISO } from '../util/datas'

/** Refeições marcadas como feitas hoje. Lança erro se a busca falhar. */
export async function buscarRefeicoesFeitasHoje(userId: string): Promise<Set<IdRefeicao>> {
  const { data, error } = await supabase
    .from('refeicoes_feitas')
    .select('refeicao')
    .eq('user_id', userId)
    .eq('dia', diaISO())
  if (error) throw new Error(error.message)
  return new Set((data ?? []).map((r) => r.refeicao as IdRefeicao))
}

/** Marca (feita = true) ou desmarca uma refeição de hoje. Lança erro se falhar. */
export async function marcarRefeicao(userId: string, refeicao: IdRefeicao, feita: boolean): Promise<void> {
  const dia = diaISO()
  const { error } = feita
    ? await supabase
        .from('refeicoes_feitas')
        .upsert({ user_id: userId, dia, refeicao }, { onConflict: 'user_id,dia,refeicao', ignoreDuplicates: true })
    : await supabase.from('refeicoes_feitas').delete().eq('user_id', userId).eq('dia', dia).eq('refeicao', refeicao)
  if (error) throw new Error(error.message)
}
