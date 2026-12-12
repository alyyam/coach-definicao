// Nomes das fases do plano. A chave é o valor da coluna configuracao.fase.
export const NOMES_DAS_FASES: Record<string, string> = {
  '0': 'Calibrar',
  '1': 'Cutting',
  pausa: 'Pausa da dieta',
  '2': 'Cutting leve',
  '3': 'Prova',
  '4': 'Pós-prova',
  '5': 'Definição final',
}

/**
 * Texto da etiqueta da fase no cabeçalho.
 * Ex.: "Fase 1 · Cutting"; a pausa vira só "Pausa da dieta";
 * um código desconhecido vira só "Fase X".
 */
export function rotuloDaFase(fase: string): string {
  const nome = NOMES_DAS_FASES[fase]
  if (!nome) return `Fase ${fase}`
  if (fase === 'pausa') return nome
  return `Fase ${fase} · ${nome}`
}
