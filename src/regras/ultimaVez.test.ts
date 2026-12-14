import { describe, expect, it } from 'vitest'
import { ultimaVezPorExercicio, type LinhaHistorico } from './ultimaVez'

const linha = (exercicio: string, dia: string, serie: number, cargaKg: number | null, reps: number): LinhaHistorico => ({
  exercicio,
  dia,
  serie,
  cargaKg,
  reps,
})

describe('ultimaVezPorExercicio', () => {
  it('pega só o último dia de cada exercício, com as séries em ordem', () => {
    const r = ultimaVezPorExercicio([
      linha('Supino reto', '2026-12-08', 1, 57.5, 10),
      linha('Supino reto', '2026-12-11', 2, 60, 10),
      linha('Supino reto', '2026-12-11', 1, 60, 10),
      linha('Supino reto', '2026-12-08', 2, 57.5, 10),
    ])
    expect(r.get('Supino reto')).toEqual([
      { serie: 1, cargaKg: 60, reps: 10 },
      { serie: 2, cargaKg: 60, reps: 10 },
    ])
  })

  it('cada exercício tem o seu próprio último dia', () => {
    const r = ultimaVezPorExercicio([
      linha('Supino reto', '2026-12-11', 1, 60, 10),
      linha('Remada', '2026-12-09', 1, 50, 12),
    ])
    expect(r.get('Supino reto')).toHaveLength(1)
    expect(r.get('Remada')).toEqual([{ serie: 1, cargaKg: 50, reps: 12 }])
  })

  it('exercício que nunca foi feito não aparece', () => {
    expect(ultimaVezPorExercicio([]).get('Supino reto')).toBeUndefined()
  })
})
