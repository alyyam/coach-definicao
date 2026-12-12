import { describe, expect, it } from 'vitest'
import { metaDoDia, type ConfigPlano } from './metaDoDia'

const fase1: ConfigPlano = {
  baseKcal: 2000,
  pctExercicio: 0.75,
  proteinaG: 165,
  gorduraG: 65,
}

describe('metaDoDia: fase 1 (base 2.000, 75%, 165 g proteína, 65 g gordura)', () => {
  it('descanso (0 kcal de exercício): 2.000 kcal e 189 g de carbo', () => {
    expect(metaDoDia(fase1, 0)).toEqual({
      kcal: 2000,
      proteinaG: 165,
      gorduraG: 65,
      carboidratoG: 189,
    })
  })

  it('só musculação (300 kcal): 2.225 kcal e 245 g de carbo', () => {
    const meta = metaDoDia(fase1, 300)
    expect(meta.kcal).toBe(2225)
    expect(meta.carboidratoG).toBe(245)
  })

  it('corrida de 10 km + musculação (1.050 kcal): 2.788 kcal e 386 g de carbo', () => {
    const meta = metaDoDia(fase1, 1050)
    expect(meta.kcal).toBe(2788)
    expect(meta.carboidratoG).toBe(386)
  })

  it('longão de 25 km (1.900 kcal): 3.425 kcal e 545 g de carbo', () => {
    const meta = metaDoDia(fase1, 1900)
    expect(meta.kcal).toBe(3425)
    expect(meta.carboidratoG).toBe(545)
  })

  it('proteína e gordura não mudam com o exercício', () => {
    for (const exercicio of [0, 300, 1050, 1900]) {
      const meta = metaDoDia(fase1, exercicio)
      expect(meta.proteinaG).toBe(165)
      expect(meta.gorduraG).toBe(65)
    }
  })
})
