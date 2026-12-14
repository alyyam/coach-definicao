import { describe, expect, it } from 'vitest'
import { maiorCargaPorDia, variacaoForca } from './forca'

describe('maiorCargaPorDia', () => {
  it('fica com a maior carga de cada dia, em ordem de data', () => {
    const r = maiorCargaPorDia([
      { exercicio: 'Supino', dia: '2026-12-11', cargaKg: 62.5 },
      { exercicio: 'Supino', dia: '2026-12-11', cargaKg: 60 },
      { exercicio: 'Supino', dia: '2026-12-04', cargaKg: 60 },
      { exercicio: 'Supino', dia: '2026-12-11', cargaKg: 62.5 },
    ])
    expect(r.get('Supino')).toEqual([
      { dia: '2026-12-04', cargaKg: 60 },
      { dia: '2026-12-11', cargaKg: 62.5 },
    ])
  })

  it('separa por exercício e ignora séries sem carga', () => {
    const r = maiorCargaPorDia([
      { exercicio: 'Supino', dia: '2026-12-11', cargaKg: 60 },
      { exercicio: 'Leg press', dia: '2026-12-12', cargaKg: 180 },
      { exercicio: 'Barra fixa', dia: '2026-12-13', cargaKg: null },
    ])
    expect(r.get('Leg press')).toEqual([{ dia: '2026-12-12', cargaKg: 180 }])
    expect(r.has('Barra fixa')).toBe(false)
  })
})

describe('variacaoForca', () => {
  it('primeiro → último dia do período', () => {
    expect(
      variacaoForca([
        { dia: '2026-11-20', cargaKg: 60 },
        { dia: '2026-12-04', cargaKg: 65 },
        { dia: '2026-12-11', cargaKg: 62.5 },
      ]),
    ).toEqual({ inicioKg: 60, fimKg: 62.5, variacaoKg: 2.5 })
  })

  it('com menos de 2 dias registrados, não há variação', () => {
    expect(variacaoForca([{ dia: '2026-12-11', cargaKg: 60 }])).toBeNull()
    expect(variacaoForca([])).toBeNull()
  })
})
