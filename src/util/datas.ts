// Datas sempre no fuso do aparelho. (toISOString() usa o horário UTC e,
// no Brasil, depois das 21h já daria o dia seguinte.)

const doisDigitos = (n: number) => String(n).padStart(2, '0')

/** Data no formato do banco (AAAA-MM-DD), no fuso do aparelho. */
export function diaISO(data: Date = new Date()): string {
  return `${data.getFullYear()}-${doisDigitos(data.getMonth() + 1)}-${doisDigitos(data.getDate())}`
}

/** Ex.: "Quinta, 10 de dezembro" (como no mockup da tela Hoje). */
export function dataPorExtenso(data: Date = new Date()): string {
  const semana = data.toLocaleDateString('pt-BR', { weekday: 'long' }).replace('-feira', '')
  const diaEMes = data.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })
  return `${semana.charAt(0).toUpperCase()}${semana.slice(1)}, ${diaEMes}`
}
