import { lerDecimal, lerInteiro } from './validarCheckin'

export type ResultadoSerie =
  | { ok: true; cargaKg: number | null; reps: number }
  | { ok: false; erro: string }

/**
 * Confere os campos de uma série antes de gravar.
 * Carga é opcional (vazio = peso do corpo); repetições são obrigatórias.
 */
export function validarSerie(kg: string, reps: string): ResultadoSerie {
  const carga = lerDecimal(kg)
  if (carga !== null && Number.isNaN(carga)) return { ok: false, erro: 'Carga: digite um número, por exemplo 62,5.' }
  if (carga !== null && carga > 500) return { ok: false, erro: 'Carga: no máximo 500 kg.' }

  const repeticoes = lerInteiro(reps)
  if (repeticoes === null) return { ok: false, erro: 'Digite as repetições que você fez.' }
  if (Number.isNaN(repeticoes) || repeticoes < 1 || repeticoes > 100) {
    return { ok: false, erro: 'Repetições: um número inteiro de 1 a 100.' }
  }

  return { ok: true, cargaKg: carga, reps: repeticoes }
}
