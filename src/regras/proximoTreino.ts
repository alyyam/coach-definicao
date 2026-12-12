export type Treino = 'A' | 'B' | 'C'

const SEQUENCIA: Treino[] = ['A', 'B', 'C']

/**
 * Próximo treino da sequência A → B → C → A.
 * Sem nenhum treino registrado (null), começa pelo A.
 */
export function proximoTreino(ultimo: Treino | null): Treino {
  if (ultimo === null) return 'A'
  const posicao = SEQUENCIA.indexOf(ultimo)
  return SEQUENCIA[(posicao + 1) % SEQUENCIA.length]
}
