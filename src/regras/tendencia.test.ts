import { describe, expect, it } from 'vitest'
import { somarDias } from '../util/datas'
import {
  estadoCintura,
  sugerirAjuste,
  tendencia,
  variacaoCintura,
  variacaoSemanal,
  type Pesagem,
} from './tendencia'

const HOJE = '2026-12-14'
/** Pesagens em dias relativos a HOJE (0 = hoje, -1 = ontem…). */
const pesagens = (...lista: [number, number][]): Pesagem[] =>
  lista.map(([dias, pesoKg]) => ({ dia: somarDias(HOJE, dias), pesoKg }))

describe('tendencia: média das últimas 7 pesagens', () => {
  it('no começo, usa as pesagens que houver', () => {
    const t = tendencia(pesagens([-2, 76], [-1, 75], [0, 74]))
    expect(t.map((x) => x.tendenciaKg)).toEqual([76, 75.5, 75])
  })

  it('a partir da 8ª pesagem, só as 7 mais recentes entram', () => {
    const lista = pesagens([-7, 80], [-6, 75], [-5, 75], [-4, 75], [-3, 75], [-2, 75], [-1, 75], [0, 75])
    expect(tendencia(lista).at(-1)?.tendenciaKg).toBe(75) // os 80 kg saíram da média
  })

  it('dias sem peso são ignorados (conta pesagens, não dias)', () => {
    const lista = pesagens([-20, 76], [-10, 74], [0, 75])
    expect(tendencia(lista).at(-1)?.tendenciaKg).toBe(75)
  })

  it('ordena por dia mesmo que venham fora de ordem', () => {
    const t = tendencia(pesagens([0, 74], [-1, 76]))
    expect(t.map((x) => x.dia)).toEqual([somarDias(HOJE, -1), HOJE])
  })
})

describe('variacaoSemanal', () => {
  it('média da semana atual − média da anterior (perdendo 0,4)', () => {
    const lista = pesagens(
      [-13, 75.4], [-11, 75.4], [-9, 75.4], [-7, 75.4],
      [-6, 75.0], [-4, 75.0], [-2, 75.0], [0, 75.0],
    )
    expect(variacaoSemanal(lista, HOJE)).toBe(-0.4)
  })

  it('menos de 4 pesagens numa das semanas: dados insuficientes', () => {
    const lista = pesagens([-13, 75], [-11, 75], [-9, 75], [-6, 75], [-4, 75], [-2, 75], [0, 75])
    expect(variacaoSemanal(lista, HOJE)).toBe('insuficiente')
  })

  it('pesagens com mais de 14 dias não entram', () => {
    const lista = pesagens(
      [-20, 90],
      [-13, 75], [-11, 75], [-9, 75], [-7, 75],
      [-6, 75], [-4, 75], [-2, 75], [0, 75],
    )
    expect(variacaoSemanal(lista, HOJE)).toBe(0)
  })
})

describe('variacaoCintura e estadoCintura', () => {
  const medidas = (...lista: [number, number][]) =>
    lista.map(([dias, cinturaCm]) => ({ dia: somarDias(HOJE, dias), cinturaCm }))

  it('última − primeira medida das últimas 4 semanas', () => {
    expect(variacaoCintura(medidas([-21, 84], [-14, 83.5], [0, 83]), HOJE)).toBe(-1)
  })

  it('precisa de 2 medidas com pelo menos 7 dias entre elas', () => {
    expect(variacaoCintura(medidas([0, 83]), HOJE)).toBeNull()
    expect(variacaoCintura(medidas([-3, 84], [0, 83]), HOJE)).toBeNull()
  })

  it('medidas com mais de 4 semanas não entram', () => {
    expect(variacaoCintura(medidas([-40, 90], [-14, 84], [0, 84]), HOJE)).toBe(0)
  })

  it('caindo a partir de −0,5 cm; subindo a partir de +0,5; parada entre', () => {
    expect(estadoCintura(-0.5)).toBe('caindo')
    expect(estadoCintura(-0.4)).toBe('parada')
    expect(estadoCintura(0.4)).toBe('parada')
    expect(estadoCintura(0.5)).toBe('subindo')
    expect(estadoCintura(null)).toBe('sem-dados')
  })
})

describe('sugerirAjuste: a tabela do plano', () => {
  const sugerir = (variacaoKgSemana: number | 'insuficiente', variacaoCinturaCm: number | null = 0) =>
    sugerirAjuste({ variacaoKgSemana, variacaoCinturaCm, baseKcal: 2000 })

  it('perdendo menos de 0,2 e cintura parada: tirar 150 kcal da base', () => {
    const s = sugerir(-0.1, 0)
    expect(s.titulo).toBe('Tirar 150 kcal da base')
    expect(s.motivo).toBe(
      'Perdendo 0,1 kg por semana e a cintura não está caindo. Sugestão: base de 2.000 para 1.850 kcal.',
    )
  })

  it('peso subindo e cintura subindo também: tirar 150', () => {
    expect(sugerir(0.2, 0.6).titulo).toBe('Tirar 150 kcal da base')
  })

  it('perdendo 0,3–0,5: manter (frase do mockup)', () => {
    expect(sugerir(-0.3)).toEqual({
      acao: 'manter',
      titulo: 'Manter',
      motivo: 'Perdendo 0,3 kg por semana, dentro da meta de 0,3–0,5. A base continua em 2.000 kcal.',
    })
    expect(sugerir(-0.4).titulo).toBe('Manter')
    expect(sugerir(-0.5).titulo).toBe('Manter')
  })

  it('perdendo mais de 0,7: somar 150 kcal na base', () => {
    const s = sugerir(-0.8)
    expect(s.titulo).toBe('Somar 150 kcal na base')
    expect(s.motivo).toContain('base de 2.000 para 2.150 kcal')
  })

  it('peso parado mas cintura caindo: manter, é recomposição', () => {
    const s = sugerir(0, -1)
    expect(s.titulo).toBe('Manter: é recomposição')
    expect(s.motivo).toContain('a cintura caiu 1,0 cm em 4 semanas')
  })

  it('entre as faixas (0,2–0,3 e 0,5–0,7): manter e observar', () => {
    for (const v of [-0.2, -0.25, -0.29, -0.51, -0.6, -0.7]) {
      expect(sugerir(v).titulo).toBe('Manter e observar mais uma semana')
    }
  })

  it('perdendo menos de 0,2 sem medidas de cintura: observar e medir', () => {
    const s = sugerir(-0.1, null)
    expect(s.titulo).toBe('Manter e observar mais uma semana')
    expect(s.motivo).toContain('Meça a cintura')
  })

  it('sem pesagens suficientes: dados insuficientes', () => {
    expect(sugerir('insuficiente').titulo).toBe('Dados insuficientes')
  })
})
