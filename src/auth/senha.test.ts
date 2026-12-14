import { describe, expect, it } from 'vitest'
import { erroNovaSenha, mensagemErroEntrar, mensagemErroLink, mensagemErroTrocar } from './senha'

describe('erroNovaSenha', () => {
  it('pede a senha quando vazia', () => {
    expect(erroNovaSenha('', '')).toBe('Digite a nova senha.')
  })
  it('recusa menos de 8 caracteres e diz quantos tem', () => {
    expect(erroNovaSenha('1234567', '1234567')).toBe('A senha precisa ter pelo menos 8 caracteres (tem 7).')
  })
  it('aceita exatamente 8', () => {
    expect(erroNovaSenha('12345678', '12345678')).toBeNull()
  })
  it('recusa quando a confirmação é diferente', () => {
    expect(erroNovaSenha('senhaboa1', 'senhaboa2')).toBe('As duas senhas não estão iguais. Digite de novo.')
  })
})

describe('mensagemErroEntrar', () => {
  it('senha ou e-mail errados', () => {
    expect(mensagemErroEntrar({ code: 'invalid_credentials', message: 'Invalid login credentials' })).toMatch(
      /^E-mail ou senha errados/,
    )
    expect(mensagemErroEntrar({ message: 'Invalid login credentials' })).toMatch(/^E-mail ou senha errados/)
  })
  it('muitas tentativas', () => {
    expect(mensagemErroEntrar({ status: 429, message: 'x' })).toBe('Muitas tentativas. Espere alguns minutos e tente de novo.')
  })
  it('outro erro mostra o motivo', () => {
    expect(mensagemErroEntrar({ message: 'Failed to fetch' })).toBe('Não deu para entrar: Failed to fetch')
  })
})

describe('mensagemErroLink', () => {
  it('limite de e-mails', () => {
    expect(mensagemErroLink({ code: 'over_email_send_rate_limit', message: 'x' })).toMatch(/^Muitos e-mails/)
  })
  it('outro erro', () => {
    expect(mensagemErroLink({ message: 'Failed to fetch' })).toBe('Não deu para enviar o e-mail: Failed to fetch')
  })
})

describe('mensagemErroTrocar', () => {
  it('senha igual à atual', () => {
    expect(mensagemErroTrocar({ code: 'same_password', message: 'x' })).toBe(
      'Essa já é a sua senha atual. Escolha uma diferente.',
    )
  })
  it('senha fraca', () => {
    expect(mensagemErroTrocar({ code: 'weak_password', message: 'x' })).toMatch(/^Senha fraca/)
  })
  it('sessão vencida pede para entrar de novo', () => {
    expect(mensagemErroTrocar({ message: 'Auth session missing!' })).toMatch(/saia e entre de novo/)
    expect(mensagemErroTrocar({ code: 'reauthentication_needed', message: 'x' })).toMatch(/saia e entre de novo/)
  })
  it('outro erro', () => {
    expect(mensagemErroTrocar({ message: 'Failed to fetch' })).toBe('Não deu para salvar a senha: Failed to fetch')
  })
})
