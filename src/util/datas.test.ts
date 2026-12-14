import { describe, expect, it } from 'vitest'
import { dataPorExtenso, diaISO, diasEntre, somarDias } from './datas'

describe('somarDias e diasEntre', () => {
  it('soma e subtrai dias, virando mês e ano', () => {
    expect(somarDias('2026-12-14', -6)).toBe('2026-12-08')
    expect(somarDias('2026-12-28', 7)).toBe('2027-01-04')
    expect(somarDias('2026-03-01', -1)).toBe('2026-02-28')
  })

  it('conta os dias entre duas datas', () => {
    expect(diasEntre('2026-12-01', '2026-12-14')).toBe(13)
    expect(diasEntre('2026-12-14', '2026-12-14')).toBe(0)
  })
})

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
