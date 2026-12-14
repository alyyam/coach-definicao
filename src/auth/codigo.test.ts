import { describe, expect, it } from 'vitest'
import { erroDeFormato, limparCodigo, mensagemDoErro } from './codigo'

describe('limparCodigo', () => {
  it('tira espaços e traços de um código colado', () => {
    expect(limparCodigo(' 123 456 ')).toBe('123456')
    expect(limparCodigo('123-456')).toBe('123456')
  })
})

describe('erroDeFormato', () => {
  it('código de 6 dígitos: ok', () => {
    expect(erroDeFormato('123456')).toBeNull()
  })

  it('aceita até 10 dígitos (tamanho configurável no Supabase)', () => {
    expect(erroDeFormato('12345678')).toBeNull()
    expect(erroDeFormato('1234567890')).toBeNull()
  })

  it('vazio pede o código', () => {
    expect(erroDeFormato('')).toBe('Digite o código que chegou no seu e-mail.')
  })

  it('letras, poucos ou muitos dígitos: pede só os números', () => {
    const msg = 'Digite só os números do código (6 dígitos).'
    expect(erroDeFormato('12345')).toBe(msg)
    expect(erroDeFormato('12345678901')).toBe(msg)
    expect(erroDeFormato('12a456')).toBe(msg)
  })
})

describe('mensagemDoErro', () => {
  it('código errado ou vencido (otp_expired)', () => {
    expect(mensagemDoErro({ code: 'otp_expired', status: 403, message: 'Token has expired or is invalid' })).toBe(
      'Código errado ou vencido. Confira os números ou peça um novo código.',
    )
  })

  it('reconhece pela mensagem quando não vem o código do erro', () => {
    expect(mensagemDoErro({ message: 'Token has expired or is invalid' })).toContain('errado ou vencido')
  })

  it('muitas tentativas', () => {
    expect(mensagemDoErro({ code: 'over_email_send_rate_limit', message: 'x' })).toBe(
      'Muitas tentativas. Espere alguns minutos e tente de novo.',
    )
    expect(mensagemDoErro({ status: 429, message: 'x' })).toContain('Muitas tentativas')
  })

  it('outros erros mostram o motivo', () => {
    expect(mensagemDoErro({ message: 'Failed to fetch' })).toBe('Não deu para entrar: Failed to fetch')
  })
})
