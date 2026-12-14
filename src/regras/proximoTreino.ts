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

/**
 * Treino a mostrar na tela Treino.
 * Se o último treino registrado foi HOJE, continua nele (para retomar o treino do dia);
 * senão, é o próximo da sequência.
 */
export function treinoDeHoje(
  ultimo: { treino: Treino; dia: string } | null,
  hoje: string,
): Treino {
  if (ultimo && ultimo.dia === hoje) return ultimo.treino
  return proximoTreino(ultimo?.treino ?? null)
}
