// Regras da tela Progresso: tendência do peso, variação semanal,
// variação da cintura e a sugestão de ajuste da base (tabela do plano).
// A sugestão só aparece na tela: o app NÃO muda a configuração sozinho.

import { diasEntre, somarDias } from '../util/datas'

export type Pesagem = { dia: string; pesoKg: number }
export type MedidaCintura = { dia: string; cinturaCm: number }

const media = (ns: number[]) => ns.reduce((t, n) => t + n, 0) / ns.length
const arredondar = (n: number, casas: number) => Math.round(n * 10 ** casas) / 10 ** casas
const porDia = <T extends { dia: string }>(lista: T[]) => [...lista].sort((a, b) => a.dia.localeCompare(b.dia))

export const JANELA_TENDENCIA = 7

/**
 * Tendência do peso: para cada pesagem, a média das últimas 7 pesagens até ela
 * (dias sem peso são ignorados; no começo, usa as que houver).
 */
export function tendencia(pesagens: Pesagem[]): { dia: string; tendenciaKg: number }[] {
  const ordenadas = porDia(pesagens)
  return ordenadas.map((p, i) => ({
    dia: p.dia,
    tendenciaKg: media(ordenadas.slice(Math.max(0, i - JANELA_TENDENCIA + 1), i + 1).map((x) => x.pesoKg)),
  }))
}

export const MIN_PESAGENS_POR_SEMANA = 4

/**
 * Variação semanal em kg/semana: média dos últimos 7 dias (hoje incluído)
 * menos a média dos 7 dias anteriores. Negativo = perdendo.
 * 'insuficiente' se alguma das duas semanas tiver menos de 4 pesagens.
 */
export function variacaoSemanal(pesagens: Pesagem[], hoje: string): number | 'insuficiente' {
  const entre = (de: string, ate: string) =>
    pesagens.filter((p) => p.dia >= de && p.dia <= ate).map((p) => p.pesoKg)

  const atual = entre(somarDias(hoje, -6), hoje)
  const anterior = entre(somarDias(hoje, -13), somarDias(hoje, -7))
  if (atual.length < MIN_PESAGENS_POR_SEMANA || anterior.length < MIN_PESAGENS_POR_SEMANA) return 'insuficiente'

  return arredondar(media(atual) - media(anterior), 2)
}

export const JANELA_CINTURA_DIAS = 28
export const LIMIAR_CINTURA_CM = 0.5

/**
 * Variação da cintura nas últimas 4 semanas (última medida − primeira), em cm.
 * null se não houver duas medidas com pelo menos 7 dias entre elas.
 */
export function variacaoCintura(medidas: MedidaCintura[], hoje: string): number | null {
  const janela = porDia(medidas).filter((m) => m.dia >= somarDias(hoje, -(JANELA_CINTURA_DIAS - 1)) && m.dia <= hoje)
  if (janela.length < 2) return null
  const primeira = janela[0]
  const ultima = janela[janela.length - 1]
  if (diasEntre(primeira.dia, ultima.dia) < 7) return null
  return arredondar(ultima.cinturaCm - primeira.cinturaCm, 1)
}

export type EstadoCintura = 'caindo' | 'parada' | 'subindo' | 'sem-dados'

export function estadoCintura(variacaoCm: number | null): EstadoCintura {
  if (variacaoCm === null) return 'sem-dados'
  if (variacaoCm <= -LIMIAR_CINTURA_CM) return 'caindo'
  if (variacaoCm >= LIMIAR_CINTURA_CM) return 'subindo'
  return 'parada'
}

export type AcaoAjuste = 'tirar' | 'manter' | 'somar' | 'recomposicao' | 'observar' | 'insuficiente'

export type SugestaoAjuste = { acao: AcaoAjuste; titulo: string; motivo: string }

export const AJUSTE_KCAL = 150

const kg = (n: number) => n.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 2 })
const kcal = (n: number) => n.toLocaleString('pt-BR')

/** "Perdendo 0,3 kg por semana" / "Ganhando 0,2 kg por semana" / "Peso estável". */
function ritmo(variacaoKgSemana: number): string {
  if (variacaoKgSemana < 0) return `Perdendo ${kg(-variacaoKgSemana)} kg por semana`
  if (variacaoKgSemana > 0) return `Ganhando ${kg(variacaoKgSemana)} kg por semana`
  return 'Peso estável'
}

/**
 * Sugestão de ajuste da base (tabela do plano), a partir da variação semanal
 * e da cintura. Faixas de perda (kg/semana):
 *   < 0,2: cintura caindo → recomposição; parada/subindo → tirar 150; sem medida → observar
 *   0,2 a < 0,3 → observar · 0,3 a 0,5 → manter · > 0,5 a 0,7 → observar · > 0,7 → somar 150
 */
export function sugerirAjuste(entrada: {
  variacaoKgSemana: number | 'insuficiente'
  variacaoCinturaCm: number | null
  baseKcal: number
}): SugestaoAjuste {
  const { variacaoKgSemana: v, variacaoCinturaCm, baseKcal } = entrada

  if (v === 'insuficiente') {
    return {
      acao: 'insuficiente',
      titulo: 'Dados insuficientes',
      motivo: `Para sugerir um ajuste, são precisas pelo menos ${MIN_PESAGENS_POR_SEMANA} pesagens em cada uma das duas últimas semanas.`,
    }
  }

  const perda = arredondar(-v, 2)
  const base = `A base continua em ${kcal(baseKcal)} kcal.`

  if (perda > 0.7) {
    return {
      acao: 'somar',
      titulo: `Somar ${AJUSTE_KCAL} kcal na base`,
      motivo: `${ritmo(v)}, mais rápido que a meta de 0,3–0,5. Sugestão: base de ${kcal(baseKcal)} para ${kcal(baseKcal + AJUSTE_KCAL)} kcal.`,
    }
  }
  if (perda >= 0.3 && perda <= 0.5) {
    return { acao: 'manter', titulo: 'Manter', motivo: `${ritmo(v)}, dentro da meta de 0,3–0,5. ${base}` }
  }
  if (perda >= 0.2) {
    // 0,2 a < 0,3 ou > 0,5 a 0,7: entre as faixas do plano.
    return {
      acao: 'observar',
      titulo: 'Manter e observar mais uma semana',
      motivo: `${ritmo(v)}, entre as faixas do plano. Vale mais uma semana de dados antes de mexer na base.`,
    }
  }

  // Perdendo menos de 0,2 kg/semana (inclui peso parado ou subindo): decide pela cintura.
  const cintura = estadoCintura(variacaoCinturaCm)
  if (cintura === 'caindo') {
    return {
      acao: 'recomposicao',
      titulo: 'Manter: é recomposição',
      motivo: `${ritmo(v)}, mas a cintura caiu ${kg(-(variacaoCinturaCm as number))} cm em 4 semanas: menos gordura, mais músculo. ${base}`,
    }
  }
  if (cintura === 'sem-dados') {
    return {
      acao: 'observar',
      titulo: 'Manter e observar mais uma semana',
      motivo: `${ritmo(v)}, mas não há medidas de cintura suficientes nas últimas 4 semanas para saber se é recomposição. Meça a cintura e confira de novo.`,
    }
  }
  return {
    acao: 'tirar',
    titulo: `Tirar ${AJUSTE_KCAL} kcal da base`,
    motivo: `${ritmo(v)} e a cintura não está caindo. Sugestão: base de ${kcal(baseKcal)} para ${kcal(baseKcal - AJUSTE_KCAL)} kcal.`,
  }
}
