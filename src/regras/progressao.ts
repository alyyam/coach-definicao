// Regra de progressão de carga.
//
// Se na última vez que fez o exercício você completou pelo menos as séries
// previstas e TODAS chegaram ao topo da faixa de repetições (ou passaram),
// a sugestão é subir a carga em 2,5 kg (a partir da maior carga usada).

export const INCREMENTO_KG = 2.5

/** Uma série já feita: carga (null = peso do corpo) e repetições. */
export type SerieFeita = { serie: number; cargaKg: number | null; reps: number | null }

/**
 * Carga sugerida para hoje, ou null se ainda não é hora de subir.
 * @param ultimaVez séries do último dia em que o exercício foi feito ([] se nunca)
 * @param repsMax topo da faixa de repetições do programa (ex.: 10 em 6–10)
 * @param seriesPrevistas número de séries do programa (ex.: 3)
 */
export function cargaParaSubir(
  ultimaVez: SerieFeita[],
  repsMax: number,
  seriesPrevistas: number,
): number | null {
  if (ultimaVez.length === 0 || ultimaVez.length < seriesPrevistas) return null

  const todasNoTopo = ultimaVez.every((s) => s.reps !== null && s.reps >= repsMax)
  if (!todasNoTopo) return null

  const cargas = ultimaVez.map((s) => s.cargaKg)
  if (cargas.some((c) => c === null)) return null // peso do corpo: sem sugestão de carga

  return Math.max(...(cargas as number[])) + INCREMENTO_KG
}

const kg = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 2 })

/** Ex.: "Suba para 62,5 kg: na última vez você fez 10 reps em todas as séries." */
export function avisoDeProgressao(novaCargaKg: number, repsMax: number): string {
  return `Suba para ${kg(novaCargaKg)} kg: na última vez você fez ${repsMax} reps em todas as séries.`
}
