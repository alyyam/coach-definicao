import { describe, expect, it } from 'vitest'
import { avisoDeProgressao, cargaParaSubir, type SerieFeita } from './progressao'

// Supino reto: 3 séries de 6–10 reps.
const REPS_MAX = 10
const SERIES = 3

const series = (...feitas: [number | null, number | null][]): SerieFeita[] =>
  feitas.map(([cargaKg, reps], i) => ({ serie: i + 1, cargaKg, reps }))

describe('cargaParaSubir', () => {
  it('todas as séries no topo (60 × 10): sobe para 62,5 kg', () => {
    expect(cargaParaSubir(series([60, 10], [60, 10], [60, 10]), REPS_MAX, SERIES)).toBe(62.5)
  })

  it('uma série abaixo do topo: não sobe', () => {
    expect(cargaParaSubir(series([60, 10], [60, 10], [60, 9]), REPS_MAX, SERIES)).toBeNull()
  })

  it('séries acima do topo também contam', () => {
    expect(cargaParaSubir(series([60, 12], [60, 11], [60, 10]), REPS_MAX, SERIES)).toBe(62.5)
  })

  it('fez menos séries que o previsto: não sobe', () => {
    expect(cargaParaSubir(series([60, 10], [60, 10]), REPS_MAX, SERIES)).toBeNull()
  })

  it('fez mais séries que o previsto, todas no topo: sobe', () => {
    expect(cargaParaSubir(series([60, 10], [60, 10], [60, 10], [60, 10]), REPS_MAX, SERIES)).toBe(62.5)
  })

  it('nunca fez o exercício: não sobe', () => {
    expect(cargaParaSubir([], REPS_MAX, SERIES)).toBeNull()
  })

  it('peso do corpo (sem carga): não sugere carga', () => {
    expect(cargaParaSubir(series([null, 10], [null, 10], [null, 10]), REPS_MAX, SERIES)).toBeNull()
  })

  it('reps não registradas contam como não atingidas', () => {
    expect(cargaParaSubir(series([60, 10], [60, null], [60, 10]), REPS_MAX, SERIES)).toBeNull()
  })

  it('cargas diferentes: sobe a partir da maior', () => {
    expect(cargaParaSubir(series([20, 12], [22, 12], [22, 12]), 12, SERIES)).toBe(24.5)
  })
})

describe('avisoDeProgressao', () => {
  it('monta a frase do mockup, com vírgula decimal', () => {
    expect(avisoDeProgressao(62.5, 10)).toBe(
      'Suba para 62,5 kg: na última vez você fez 10 reps em todas as séries.',
    )
  })

  it('carga inteira sem casas decimais', () => {
    expect(avisoDeProgressao(25, 12)).toBe('Suba para 25 kg: na última vez você fez 12 reps em todas as séries.')
  })
})
