// Força na tela Progresso: maior carga de cada exercício por dia e a variação no período.

/** Exercícios acompanhados no Progresso (um por treino). Nomes iguais aos da tabela programa. */
export const EXERCICIOS_PRINCIPAIS = [
  'Supino reto (barra ou halteres)',
  'Leg press',
  'Puxada frontal ou barra fixa',
] as const

export type LinhaCarga = { exercicio: string; dia: string; cargaKg: number | null }
export type CargaDoDia = { dia: string; cargaKg: number }

/** Para cada exercício, a maior carga de cada dia, em ordem de data. Linhas sem carga são ignoradas. */
export function maiorCargaPorDia(linhas: LinhaCarga[]): Map<string, CargaDoDia[]> {
  const maiores = new Map<string, Map<string, number>>()
  for (const l of linhas) {
    if (l.cargaKg === null) continue
    const dias = maiores.get(l.exercicio) ?? new Map<string, number>()
    dias.set(l.dia, Math.max(dias.get(l.dia) ?? -Infinity, l.cargaKg))
    maiores.set(l.exercicio, dias)
  }

  const resultado = new Map<string, CargaDoDia[]>()
  for (const [exercicio, dias] of maiores) {
    resultado.set(
      exercicio,
      [...dias].map(([dia, cargaKg]) => ({ dia, cargaKg })).sort((a, b) => a.dia.localeCompare(b.dia)),
    )
  }
  return resultado
}

/** Variação da carga entre o primeiro e o último dia; null com menos de 2 dias registrados. */
export function variacaoForca(
  dias: CargaDoDia[],
): { inicioKg: number; fimKg: number; variacaoKg: number } | null {
  if (dias.length < 2) return null
  const inicioKg = dias[0].cargaKg
  const fimKg = dias[dias.length - 1].cargaKg
  return { inicioKg, fimKg, variacaoKg: Math.round((fimKg - inicioKg) * 100) / 100 }
}
