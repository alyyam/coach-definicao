import { supabase } from '../lib/supabase'
import type { ValoresCheckin } from '../regras/validarCheckin'
import { diaISO } from '../util/datas'

/** Check-in de hoje, se existir (null se ainda não foi feito). Lança erro se a busca falhar. */
export async function buscarCheckinDeHoje(userId: string): Promise<ValoresCheckin | null> {
  const { data, error } = await supabase
    .from('checkins')
    .select('peso_kg, sono_h, energia, cintura_cm, gasto_exercicio_kcal')
    .eq('user_id', userId)
    .eq('dia', diaISO())
    .maybeSingle()

  if (error) throw new Error(error.message)
  if (!data) return null

  const numeroOuNull = (v: unknown) => (v === null || v === undefined ? null : Number(v))
  return {
    pesoKg: Number(data.peso_kg),
    sonoH: Number(data.sono_h),
    energia: Number(data.energia),
    cinturaCm: numeroOuNull(data.cintura_cm),
    exercicioKcal: Number(data.gasto_exercicio_kcal ?? 0),
  }
}

/**
 * Grava o check-in de hoje. Se já existir um nesse dia, atualiza
 * (a tabela só aceita um por pessoa e por dia). Lança erro se falhar.
 */
export async function salvarCheckinDeHoje(userId: string, valores: ValoresCheckin): Promise<void> {
  const { error } = await supabase.from('checkins').upsert(
    {
      user_id: userId,
      dia: diaISO(),
      peso_kg: valores.pesoKg,
      sono_h: valores.sonoH,
      energia: valores.energia,
      cintura_cm: valores.cinturaCm,
      gasto_exercicio_kcal: valores.exercicioKcal,
    },
    { onConflict: 'user_id,dia' },
  )

  if (error) throw new Error(error.message)
}
