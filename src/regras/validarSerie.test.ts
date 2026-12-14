import { describe, expect, it } from 'vitest'
import { validarSerie } from './validarSerie'

describe('validarSerie', () => {
  it('carga com vírgula e repetições: ok', () => {
    expect(validarSerie('62,5', '8')).toEqual({ ok: true, cargaKg: 62.5, reps: 8 })
  })

  it('carga vazia vale como peso do corpo', () => {
    expect(validarSerie('', '12')).toEqual({ ok: true, cargaKg: null, reps: 12 })
  })

  it('repetições são obrigatórias', () => {
    expect(validarSerie('60', '')).toEqual({ ok: false, erro: 'Digite as repetições que você fez.' })
  })

  it('repetições: inteiro de 1 a 100', () => {
    const erro = { ok: false, erro: 'Repetições: um número inteiro de 1 a 100.' }
    expect(validarSerie('60', '0')).toEqual(erro)
    expect(validarSerie('60', '101')).toEqual(erro)
    expect(validarSerie('60', '8,5')).toEqual(erro)
  })

  it('carga precisa ser um número de até 500 kg', () => {
    expect(validarSerie('abc', '8')).toEqual({ ok: false, erro: 'Carga: digite um número, por exemplo 62,5.' })
    expect(validarSerie('501', '8')).toEqual({ ok: false, erro: 'Carga: no máximo 500 kg.' })
  })
})
