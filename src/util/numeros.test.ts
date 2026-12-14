import { describe, expect, it } from 'vitest'
import { dataCurta } from './datas'
import { comSinal, umaCasa } from './numeros'

describe('umaCasa', () => {
  it('sempre uma casa, com vírgula', () => {
    expect(umaCasa(74.4)).toBe('74,4')
    expect(umaCasa(75)).toBe('75,0')
    expect(umaCasa(74.46)).toBe('74,5')
  })
})

describe('comSinal', () => {
  it('positivo com +, negativo com − tipográfico, zero sem sinal', () => {
    expect(comSinal(2.5)).toBe('+2,5')
    expect(comSinal(-1.2)).toBe('−1,2')
    expect(comSinal(0)).toBe('0,0')
    expect(comSinal(-0.04)).toBe('0,0')
  })
})

describe('dataCurta', () => {
  it('"2026-12-08" vira "08/12"', () => {
    expect(dataCurta('2026-12-08')).toBe('08/12')
  })
})
