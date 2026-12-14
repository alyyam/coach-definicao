// Validação do formulário de check-in.
// Recebe o que foi digitado (texto) e devolve os números prontos para salvar,
// ou uma mensagem clara para cada campo com problema.

/** O que está nos campos da tela, do jeito que foi digitado. */
export type CamposCheckin = {
  peso: string
  sono: string
  energia: number | null
  cintura: string
  exercicio: string
}

/** Valores conferidos, prontos para gravar. */
export type ValoresCheckin = {
  pesoKg: number
  sonoH: number
  energia: number
  cinturaCm: number | null
  exercicioKcal: number
}

export type ErrosCheckin = Partial<Record<keyof CamposCheckin, string>>

export type ResultadoValidacao =
  | { ok: true; valores: ValoresCheckin }
  | { ok: false; erros: ErrosCheckin }

/**
 * Lê um número escrito em português: "74,8" ou "74.8".
 * Devolve null se o campo estiver vazio e NaN se não for um número.
 */
export function lerDecimal(texto: string): number | null {
  const t = texto.trim()
  if (t === '') return null
  if (!/^\d+([.,]\d+)?$/.test(t)) return NaN
  return Number(t.replace(',', '.'))
}

/**
 * Lê um número inteiro, aceitando ponto de milhar: "1050" ou "1.050".
 * Devolve null se vazio e NaN se não for um inteiro.
 */
export function lerInteiro(texto: string): number | null {
  const t = texto.trim()
  if (t === '') return null
  if (/^\d+$/.test(t)) return Number(t)
  if (/^\d{1,3}(\.\d{3})+$/.test(t)) return Number(t.replaceAll('.', ''))
  return NaN
}

export function validarCheckin(campos: CamposCheckin): ResultadoValidacao {
  const erros: ErrosCheckin = {}

  const peso = lerDecimal(campos.peso)
  if (peso === null) erros.peso = 'Informe o peso.'
  else if (Number.isNaN(peso)) erros.peso = 'Digite um número, por exemplo 74,8.'
  else if (peso < 30 || peso > 200) erros.peso = 'O peso deve ficar entre 30 e 200 kg.'

  const sono = lerDecimal(campos.sono)
  if (sono === null) erros.sono = 'Informe as horas de sono.'
  else if (Number.isNaN(sono)) erros.sono = 'Digite um número, por exemplo 7,5.'
  else if (sono > 24) erros.sono = 'O sono deve ficar entre 0 e 24 horas.'

  const energia = campos.energia
  if (energia === null || ![1, 2, 3, 4, 5].includes(energia)) {
    erros.energia = 'Escolha a energia, de 1 a 5.'
  }

  const cintura = lerDecimal(campos.cintura)
  if (cintura !== null) {
    if (Number.isNaN(cintura)) erros.cintura = 'Digite um número, por exemplo 82,5.'
    else if (cintura <= 0) erros.cintura = 'A cintura deve ser maior que zero.'
  }

  const exercicio = lerInteiro(campos.exercicio)
  if (exercicio === null) erros.exercicio = 'Informe as calorias do exercício (0 se não treinou).'
  else if (Number.isNaN(exercicio)) erros.exercicio = 'Use um número inteiro, por exemplo 1050.'
  else if (exercicio > 6000) erros.exercicio = 'As calorias do exercício devem ficar entre 0 e 6.000.'

  if (Object.keys(erros).length > 0) return { ok: false, erros }

  return {
    ok: true,
    valores: {
      pesoKg: peso as number,
      sonoH: sono as number,
      energia: energia as number,
      cinturaCm: cintura,
      exercicioKcal: exercicio as number,
    },
  }
}
