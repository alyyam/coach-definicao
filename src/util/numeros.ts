/** Número com uma casa decimal em português: 74.4 → "74,4". */
export const umaCasa = (n: number) =>
  n.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

/**
 * Variação com sinal e uma casa: −1.2 → "−1,2"; 2.5 → "+2,5"; 0 → "0,0".
 * Usa o sinal de menos tipográfico (−), mais legível que o hífen.
 */
export function comSinal(n: number): string {
  const arredondado = Math.round(n * 10) / 10
  if (arredondado > 0) return `+${umaCasa(arredondado)}`
  if (arredondado < 0) return `−${umaCasa(-arredondado)}`
  return umaCasa(0)
}
