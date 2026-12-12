import { describe, expect, it } from 'vitest'
import { dataPorExtenso, diaISO } from './datas'

describe('diaISO', () => {
  it('usa o dia do aparelho, com zeros à esquerda', () => {
    expect(diaISO(new Date(2026, 0, 5))).toBe('2026-01-05')
  })

  it('às 23h59 ainda é o mesmo dia (não pula para o dia seguinte)', () => {
    expect(diaISO(new Date(2026, 11, 10, 23, 59))).toBe('2026-12-10')
  })
})

describe('dataPorExtenso', () => {
  it('quinta-feira vira "Quinta", como no mockup', () => {
    expect(dataPorExtenso(new Date(2026, 11, 10))).toBe('Quinta, 10 de dezembro')
  })

  it('sábado e domingo ficam inteiros', () => {
    expect(dataPorExtenso(new Date(2026, 11, 12))).toBe('Sábado, 12 de dezembro')
    expect(dataPorExtenso(new Date(2026, 11, 13))).toBe('Domingo, 13 de dezembro')
  })
})
