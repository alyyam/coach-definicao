// Motor de regras: calcula a meta de calorias e macros de um dia.
//
// Regra:
//   meta (kcal) = o MAIOR entre
//                 (base + percentual × calorias do exercício) e
//                 (piso + calorias do exercício)
//   O piso garante que, descontado o exercício, sobram pelo menos `pisoKcal`.
//   proteína e gordura são fixas
//   carboidrato (g) = (meta − proteína × 4 − gordura × 9) ÷ 4
//
// Cada grama de proteína e de carboidrato tem 4 kcal; cada grama de gordura, 9 kcal.

export type ConfigPlano = {
  baseKcal: number
  /** Fração das calorias do exercício que entra na meta: 0.75 = 75%. */
  pctExercicio: number
  /** Mínimo de kcal que deve sobrar depois de descontar o exercício (ex.: 1950). */
  pisoKcal: number
  proteinaG: number
  gorduraG: number
}

export type MetaDoDia = {
  kcal: number
  proteinaG: number
  gorduraG: number
  carboidratoG: number
}

const KCAL_POR_G_PROTEINA = 4
const KCAL_POR_G_CARBOIDRATO = 4
const KCAL_POR_G_GORDURA = 9

export function metaDoDia(config: ConfigPlano, exercicioKcal: number): MetaDoDia {
  const pelaRegraBase = config.baseKcal + config.pctExercicio * exercicioKcal
  const peloPiso = config.pisoKcal + exercicioKcal
  const kcal = Math.round(Math.max(pelaRegraBase, peloPiso))

  const kcalProteina = config.proteinaG * KCAL_POR_G_PROTEINA
  const kcalGordura = config.gorduraG * KCAL_POR_G_GORDURA
  const carboidratoG = Math.round(
    (kcal - kcalProteina - kcalGordura) / KCAL_POR_G_CARBOIDRATO,
  )

  return {
    kcal,
    proteinaG: config.proteinaG,
    gorduraG: config.gorduraG,
    carboidratoG,
  }
}
