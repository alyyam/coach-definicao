import { describe, expect, it } from 'vitest'
import { proximoTreino } from './proximoTreino'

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
