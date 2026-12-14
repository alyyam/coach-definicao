import { describe, expect, it } from 'vitest'
import { escalaY } from './eixo'

describe('escalaY', () => {
  it('entre 2 e 4 marcas redondas, dentro do intervalo', () => {
    const e = escalaY([74.3, 75.9])
    expect(e.marcas.length).toBeGreaterThanOrEqual(2)
    expect(e.marcas.length).toBeLessThanOrEqual(4)
    for (const m of e.marcas) {
      expect(m).toBeGreaterThanOrEqual(e.min)
      expect(m).toBeLessThanOrEqual(e.max)
    }
  })

  it('o intervalo tem folga em volta dos dados', () => {
    const e = escalaY([74.3, 75.9])
    expect(e.min).toBeLessThan(74.3)
    expect(e.max).toBeGreaterThan(75.9)
  })

  it('variação grande usa passo maior (no máximo 4 marcas)', () => {
    expect(escalaY([70, 82]).marcas.length).toBeLessThanOrEqual(4)
  })

  it('todos os valores iguais: ainda dá duas marcas', () => {
    const e = escalaY([75, 75, 75])
    expect(e.marcas.length).toBeGreaterThanOrEqual(2)
    expect(e.max).toBeGreaterThan(e.min)
  })
})
