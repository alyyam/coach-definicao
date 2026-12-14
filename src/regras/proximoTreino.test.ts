import { describe, expect, it } from 'vitest'
import { proximoTreino, treinoDeHoje } from './proximoTreino'

describe('proximoTreino: sequência A → B → C → A', () => {
  it('sem nenhum treino registrado, começa pelo A', () => {
    expect(proximoTreino(null)).toBe('A')
  })

  it('depois do A vem o B', () => {
    expect(proximoTreino('A')).toBe('B')
  })

  it('depois do B vem o C', () => {
    expect(proximoTreino('B')).toBe('C')
  })

  it('depois do C volta para o A', () => {
    expect(proximoTreino('C')).toBe('A')
  })
})

describe('treinoDeHoje: retomar o treino do dia', () => {
  it('sem nenhum treino registrado, começa pelo A', () => {
    expect(treinoDeHoje(null, '2026-12-14')).toBe('A')
  })

  it('último treino foi hoje: continua nele', () => {
    expect(treinoDeHoje({ treino: 'A', dia: '2026-12-14' }, '2026-12-14')).toBe('A')
  })

  it('último treino foi em outro dia: vai para o próximo', () => {
    expect(treinoDeHoje({ treino: 'A', dia: '2026-12-12' }, '2026-12-14')).toBe('B')
    expect(treinoDeHoje({ treino: 'C', dia: '2026-12-12' }, '2026-12-14')).toBe('A')
  })
})
