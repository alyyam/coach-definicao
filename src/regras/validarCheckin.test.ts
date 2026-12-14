import { describe, expect, it } from 'vitest'
import { lerDecimal, lerInteiro, validarCheckin, type CamposCheckin } from './validarCheckin'

const valido: CamposCheckin = {
  peso: '74,8',
  sono: '7,5',
  energia: 4,
  cintura: '',
  exercicio: '1050',
}

const errosDe = (campos: Partial<CamposCheckin>) => {
  const r = validarCheckin({ ...valido, ...campos })
  return r.ok ? {} : r.erros
}

describe('lerDecimal: números escritos em português', () => {
  it('aceita vírgula e ponto como decimal', () => {
    expect(lerDecimal('74,8')).toBe(74.8)
    expect(lerDecimal('74.8')).toBe(74.8)
    expect(lerDecimal(' 80 ')).toBe(80)
  })

  it('campo vazio é null; texto é NaN', () => {
    expect(lerDecimal('')).toBeNull()
    expect(lerDecimal('abc')).toBeNaN()
    expect(lerDecimal('-5')).toBeNaN()
  })
})

describe('lerInteiro: calorias, com ponto de milhar', () => {
  it('"1.050" é mil e cinquenta, não 1,05', () => {
    expect(lerInteiro('1.050')).toBe(1050)
    expect(lerInteiro('1050')).toBe(1050)
    expect(lerInteiro('0')).toBe(0)
  })

  it('decimal ou texto não são inteiros', () => {
    expect(lerInteiro('10,5')).toBeNaN()
    expect(lerInteiro('1.05')).toBeNaN()
    expect(lerInteiro('muito')).toBeNaN()
  })
})

describe('validarCheckin', () => {
  it('check-in completo e válido devolve os números prontos', () => {
    expect(validarCheckin(valido)).toEqual({
      ok: true,
      valores: { pesoKg: 74.8, sonoH: 7.5, energia: 4, cinturaCm: null, exercicioKcal: 1050 },
    })
  })

  it('cintura é opcional, mas quando preenchida vira número', () => {
    const r = validarCheckin({ ...valido, cintura: '82,5' })
    expect(r.ok && r.valores.cinturaCm).toBe(82.5)
  })

  it('peso: obrigatório, numérico e entre 30 e 200 kg', () => {
    expect(errosDe({ peso: '' }).peso).toBe('Informe o peso.')
    expect(errosDe({ peso: 'abc' }).peso).toBe('Digite um número, por exemplo 74,8.')
    expect(errosDe({ peso: '29,9' }).peso).toBe('O peso deve ficar entre 30 e 200 kg.')
    expect(errosDe({ peso: '200,1' }).peso).toBe('O peso deve ficar entre 30 e 200 kg.')
    expect(errosDe({ peso: '30' }).peso).toBeUndefined()
    expect(errosDe({ peso: '200' }).peso).toBeUndefined()
  })

  it('sono: obrigatório e entre 0 e 24 horas', () => {
    expect(errosDe({ sono: '' }).sono).toBe('Informe as horas de sono.')
    expect(errosDe({ sono: '25' }).sono).toBe('O sono deve ficar entre 0 e 24 horas.')
    expect(errosDe({ sono: '0' }).sono).toBeUndefined()
    expect(errosDe({ sono: '24' }).sono).toBeUndefined()
  })

  it('energia: precisa escolher de 1 a 5', () => {
    expect(errosDe({ energia: null }).energia).toBe('Escolha a energia, de 1 a 5.')
    expect(errosDe({ energia: 6 }).energia).toBe('Escolha a energia, de 1 a 5.')
  })

  it('cintura preenchida precisa ser um número maior que zero', () => {
    expect(errosDe({ cintura: 'x' }).cintura).toBe('Digite um número, por exemplo 82,5.')
    expect(errosDe({ cintura: '0' }).cintura).toBe('A cintura deve ser maior que zero.')
  })

  it('calorias do exercício: obrigatórias, inteiras e de 0 a 6.000', () => {
    expect(errosDe({ exercicio: '' }).exercicio).toBe(
      'Informe as calorias do exercício (0 se não treinou).',
    )
    expect(errosDe({ exercicio: '10,5' }).exercicio).toBe('Use um número inteiro, por exemplo 1050.')
    expect(errosDe({ exercicio: '6001' }).exercicio).toBe(
      'As calorias do exercício devem ficar entre 0 e 6.000.',
    )
    expect(errosDe({ exercicio: '0' }).exercicio).toBeUndefined()
    expect(errosDe({ exercicio: '6.000' }).exercicio).toBeUndefined()
  })

  it('mostra todos os erros de uma vez, não só o primeiro', () => {
    const r = validarCheckin({ peso: '', sono: '', energia: null, cintura: '', exercicio: '' })
    expect(r.ok).toBe(false)
    expect(Object.keys(r.ok ? {} : r.erros).sort()).toEqual(['energia', 'exercicio', 'peso', 'sono'])
  })
})
