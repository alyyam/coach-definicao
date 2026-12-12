import { describe, expect, it } from 'vitest'
import { metaDoDia, type ConfigPlano } from './metaDoDia'

const fase1: ConfigPlano = {
  baseKcal: 2000,
  pctExercicio: 0.75,
  pisoKcal: 1950,
  proteinaG: 165,
  gorduraG: 65,
}

describe('metaDoDia: fase 1 (base 2.000, 75%, piso 1.950, 165 g proteína, 65 g gordura)', () => {
  it('descanso (0 kcal): 2.000 kcal e 189 g de carbo, pela regra base', () => {
    expect(metaDoDia(fase1, 0)).toEqual({
      kcal: 2000,
      proteinaG: 165,
      gorduraG: 65,
      carboidratoG: 189,
    })
  })

  it('treino leve (100 kcal): 2.075 kcal e 208 g de carbo, pela regra base', () => {
    const meta = metaDoDia(fase1, 100)
    expect(meta.kcal).toBe(2075)
    expect(meta.carboidratoG).toBe(208)
  })

  it('só musculação (300 kcal): 2.250 kcal e 251 g de carbo, pelo piso', () => {
    const meta = metaDoDia(fase1, 300)
    expect(meta.kcal).toBe(2250)
    expect(meta.carboidratoG).toBe(251)
  })

  it('corrida de 10 km + musculação (1.050 kcal): 3.000 kcal e 439 g de carbo, pelo piso', () => {
    const meta = metaDoDia(fase1, 1050)
    expect(meta.kcal).toBe(3000)
    expect(meta.carboidratoG).toBe(439)
  })

  it('longão de 25 km (1.900 kcal): 3.850 kcal e 651 g de carbo, pelo piso', () => {
    const meta = metaDoDia(fase1, 1900)
    expect(meta.kcal).toBe(3850)
    expect(meta.carboidratoG).toBe(651)
  })

  it('descontado o exercício, nunca sobra menos que o piso', () => {
    for (const exercicio of [0, 100, 300, 1050, 1900]) {
      const meta = metaDoDia(fase1, exercicio)
      expect(meta.kcal - exercicio).toBeGreaterThanOrEqual(fase1.pisoKcal)
    }
  })

  it('o piso vem da configuração: com piso 1.800, a musculação volta para a regra base', () => {
    const meta = metaDoDia({ ...fase1, pisoKcal: 1800 }, 300)
    // regra base 2.225 > piso 1.800 + 300 = 2.100
    expect(meta.kcal).toBe(2225)
  })

  it('proteína e gordura não mudam com o exercício', () => {
    for (const exercicio of [0, 100, 300, 1050, 1900]) {
      const meta = metaDoDia(fase1, exercicio)
      expect(meta.proteinaG).toBe(165)
      expect(meta.gorduraG).toBe(65)
    }
  })
})
