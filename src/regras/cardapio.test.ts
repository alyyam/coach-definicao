import { describe, expect, it } from 'vitest'
import { ajustarCardapio, CARDAPIO_BASE } from './cardapio'

const ids = (meta: number) => ajustarCardapio(meta).refeicoes.map((r) => r.id)
const refeicao = (meta: number, id: string) => ajustarCardapio(meta).refeicoes.find((r) => r.id === id)

describe('cardápio base', () => {
  it('soma 2.235 kcal', () => {
    expect(CARDAPIO_BASE.reduce((t, r) => t + r.kcal, 0)).toBe(2235)
  })
})

describe('ajustarCardapio', () => {
  it('meta 2.235: cardápio base, sem mudanças', () => {
    const c = ajustarCardapio(2235)
    expect(c.refeicoes).toEqual(CARDAPIO_BASE)
    expect(c.totalKcal).toBe(2235)
    expect(c.aviso).toBeNull()
  })

  it('meta 2.350 (fase 0, descanso): +100 g de arroz no jantar', () => {
    const c = ajustarCardapio(2350)
    expect(ids(2350)).toEqual(['cafe', 'almoco', 'lanche', 'jantar', 'ceia'])
    expect(refeicao(2350, 'jantar')?.itens).toContain('100 g arroz cozido')
    expect(refeicao(2350, 'jantar')?.nota).toBe('Extra de hoje: +100 g de arroz')
    expect(c.totalKcal).toBe(2365)
    expect(c.aviso).toBeNull()
  })

  it('meta 2.000 (fase 1, descanso): sem ceia', () => {
    const c = ajustarCardapio(2000)
    expect(ids(2000)).toEqual(['cafe', 'almoco', 'lanche', 'jantar'])
    expect(refeicao(2000, 'almoco')?.itens).toContain('150 g arroz cozido')
    expect(c.totalKcal).toBe(2075)
  })

  it('meta 3.000: pré-treino + 300 g de arroz no jantar', () => {
    const c = ajustarCardapio(3000)
    expect(ids(3000)).toEqual(['cafe', 'almoco', 'pre_treino', 'lanche', 'jantar', 'ceia'])
    expect(refeicao(3000, 'jantar')?.itens).toContain('300 g arroz cozido')
    expect(c.totalKcal).toBe(2925)
    expect(c.aviso).toBeNull()
  })

  it('meta 3.850 (longão): pré-treino + 300 g de arroz + aviso "Faltam ~925 kcal…"', () => {
    const c = ajustarCardapio(3850)
    expect(ids(3850)).toContain('pre_treino')
    expect(refeicao(3850, 'jantar')?.itens).toContain('300 g arroz cozido')
    expect(c.aviso).toBe(
      'Faltam ~925 kcal: complete com géis/Tailwind durante a corrida e um lanche extra de carboidrato',
    )
  })

  it('sobrando muito: tira a ceia e depois metade do arroz do almoço', () => {
    // 1.950: diferença −285 → sem ceia (−125) → metade do arroz (−27)
    const c = ajustarCardapio(1950)
    expect(ids(1950)).not.toContain('ceia')
    expect(refeicao(1950, 'almoco')?.itens).toContain('75 g arroz cozido')
    expect(c.totalKcal).toBe(1977)
  })

  it('dentro da tolerância de ±100 kcal: não mexe', () => {
    expect(ajustarCardapio(2335).refeicoes).toEqual(CARDAPIO_BASE)
    expect(ajustarCardapio(2135).refeicoes).toEqual(CARDAPIO_BASE)
  })

  it('não altera o cardápio base guardado', () => {
    ajustarCardapio(3850)
    ajustarCardapio(1950)
    expect(CARDAPIO_BASE.reduce((t, r) => t + r.kcal, 0)).toBe(2235)
    expect(CARDAPIO_BASE.find((r) => r.id === 'jantar')?.itens).toHaveLength(4)
  })
})

describe('ajustarCardapio: proteína', () => {
  it('cardápio base: 197 g', () => {
    expect(ajustarCardapio(2235).totalProteinaG).toBe(197)
  })

  it('pré-treino tem 7 g', () => {
    expect(refeicao(3000, 'pre_treino')?.proteinaG).toBe(7)
  })

  it('+100 g de arroz no jantar: +2,7 g (56 → 58,7)', () => {
    expect(refeicao(2350, 'jantar')?.proteinaG).toBe(58.7)
    expect(ajustarCardapio(2350).totalProteinaG).toBe(199.7)
  })

  it('+300 g de arroz no jantar: +8,1 g (56 → 64,1), sem resíduo de arredondamento', () => {
    expect(refeicao(3000, 'jantar')?.proteinaG).toBe(64.1)
    // 49 + 56 + 7 + 31 + 64,1 + 5
    expect(ajustarCardapio(3000).totalProteinaG).toBe(212.1)
  })

  it('metade do arroz do almoço: −75 g de arroz, −2,0 g (56 → 54)', () => {
    expect(refeicao(1950, 'almoco')?.proteinaG).toBe(54)
  })

  it('sem ceia: −5 g', () => {
    expect(ajustarCardapio(2000).totalProteinaG).toBe(192)
  })
})
