import type { SerieFeita } from './progressao'

/** Uma linha da tabela series, do jeito que a busca devolve. */
export type LinhaHistorico = {
  exercicio: string
  dia: string
  serie: number
  cargaKg: number | null
  reps: number | null
}

/**
 * Para cada exercício, as séries do ÚLTIMO dia em que ele foi feito,
 * em ordem de série. Exercício que nunca foi feito não aparece no resultado.
 */
export function ultimaVezPorExercicio(linhas: LinhaHistorico[]): Map<string, SerieFeita[]> {
  // Último dia de cada exercício (datas AAAA-MM-DD comparam bem como texto).
  const ultimoDia = new Map<string, string>()
  for (const l of linhas) {
    const atual = ultimoDia.get(l.exercicio)
    if (!atual || l.dia > atual) ultimoDia.set(l.exercicio, l.dia)
  }

  const resultado = new Map<string, SerieFeita[]>()
  for (const l of linhas) {
    if (l.dia !== ultimoDia.get(l.exercicio)) continue
    const lista = resultado.get(l.exercicio) ?? []
    lista.push({ serie: l.serie, cargaKg: l.cargaKg, reps: l.reps })
    resultado.set(l.exercicio, lista)
  }
  for (const lista of resultado.values()) lista.sort((a, b) => a.serie - b.serie)

  return resultado
}
