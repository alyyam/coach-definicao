import { describe, expect, it } from 'vitest'
import { rotuloDaFase } from './fases'

describe('rotuloDaFase', () => {
  it.each([
    ['0', 'Fase 0 · Calibrar'],
    ['1', 'Fase 1 · Cutting'],
    ['2', 'Fase 2 · Cutting leve'],
    ['3', 'Fase 3 · Prova'],
    ['4', 'Fase 4 · Pós-prova'],
    ['5', 'Fase 5 · Definição final'],
  ])('fase %s vira "%s"', (fase, rotulo) => {
    expect(rotuloDaFase(fase)).toBe(rotulo)
  })

  it('a pausa vira só "Pausa da dieta"', () => {
    expect(rotuloDaFase('pausa')).toBe('Pausa da dieta')
  })

  it('código desconhecido não quebra: vira só "Fase X"', () => {
    expect(rotuloDaFase('9')).toBe('Fase 9')
  })
})
