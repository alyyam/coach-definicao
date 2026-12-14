/**
 * Escala vertical de um gráfico: o intervalo mostrado (com uma folga) e
 * de 2 a 4 marcas "redondas" (passo de 0,5, 1, 2, 5 ou 10) dentro dele.
 */
export function escalaY(valores: number[]): { min: number; max: number; marcas: number[] } {
  let min = Math.min(...valores)
  let max = Math.max(...valores)
  const folga = Math.max(0.2, (max - min) * 0.1)
  min -= folga
  max += folga

  const arred = (n: number) => Math.round(n * 10) / 10
  for (const passo of [0.5, 1, 2, 5, 10]) {
    const marcas: number[] = []
    for (let v = Math.ceil(min / passo) * passo; v <= max + 1e-9; v += passo) marcas.push(arred(v))
    if (marcas.length <= 4) {
      if (marcas.length >= 2) return { min, max, marcas }
      break
    }
  }

  // Intervalo muito estreito: alarga até caber duas marcas de 0,5.
  min = Math.floor(min * 2) / 2
  max = Math.max(Math.ceil(max * 2) / 2, min + 0.5)
  return { min, max, marcas: [arred(min), arred(max)] }
}
