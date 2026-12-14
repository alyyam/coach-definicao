// Datas sempre no fuso do aparelho. (toISOString() usa o horário UTC e,
// no Brasil, depois das 21h já daria o dia seguinte.)

const doisDigitos = (n: number) => String(n).padStart(2, '0')

/** Data no formato do banco (AAAA-MM-DD), no fuso do aparelho. */
export function diaISO(data: Date = new Date()): string {
  return `${data.getFullYear()}-${doisDigitos(data.getMonth() + 1)}-${doisDigitos(data.getDate())}`
}

/**
 * Soma (ou subtrai) dias a uma data AAAA-MM-DD. Faz a conta em UTC,
 * só sobre a data, então não sofre com fuso nem horário de verão.
 */
export function somarDias(dia: string, dias: number): string {
  const d = new Date(`${dia}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + dias)
  return d.toISOString().slice(0, 10)
}

/** Dias entre duas datas AAAA-MM-DD (b − a). */
export function diasEntre(a: string, b: string): number {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000)
}

/** Data AAAA-MM-DD curta: "08/12". */
export function dataCurta(dia: string): string {
  const [, mes, d] = dia.split('-')
  return `${d}/${mes}`
}

/** Ex.: "Quinta, 10 de dezembro" (como no mockup da tela Hoje). */
export function dataPorExtenso(data: Date = new Date()): string {
  const semana = data.toLocaleDateString('pt-BR', { weekday: 'long' }).replace('-feira', '')
  const diaEMes = data.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })
  return `${semana.charAt(0).toUpperCase()}${semana.slice(1)}, ${diaEMes}`
}
