// Cardápio do dia: o cardápio base ajustado à meta de calorias.
//
// diferenca = meta − total do cardápio; tolerância de ±100 kcal.
// Para assim que |diferenca| ≤ 100.
//   Se faltar: (1) pré-treino (+300) se diferenca ≥ 200;
//              (2) +100 g de arroz no jantar (+130) enquanto diferenca ≥ 30, até 3 vezes;
//              (3) se ainda faltar mais de 100, aviso para completar na corrida.
//   Se sobrar: (1) tira a ceia (−160); (2) tira metade do arroz do almoço (−98).

export type IdRefeicao = 'cafe' | 'almoco' | 'pre_treino' | 'lanche' | 'jantar' | 'ceia'

export type Refeicao = {
  /** Também é o valor gravado em refeicoes_feitas.refeicao. */
  id: IdRefeicao
  nome: string
  hora: string | null
  itens: string[]
  kcal: number
  proteinaG: number
  /** Nota do ajuste do dia (ex.: "Extra de hoje: +300 g de arroz"). */
  nota: string | null
}

export const CARDAPIO_BASE: readonly Refeicao[] = [
  {
    id: 'cafe',
    nome: 'Café',
    hora: '6h30',
    itens: ['200 g iogurte grego natural sem gordura', '40 g aveia', '100 g frutas vermelhas', '1 scoop de whey'],
    kcal: 440,
    proteinaG: 49,
    nota: null,
  },
  {
    id: 'almoco',
    nome: 'Almoço',
    hora: '12h',
    itens: [
      '150 g frango cozido (ou ~300 g do frango da semana)',
      '150 g arroz cozido',
      '100 g feijão',
      'salada à vontade',
      '1 col. sopa azeite',
    ],
    kcal: 655,
    proteinaG: 56,
    nota: null,
  },
  {
    id: 'lanche',
    nome: 'Lanche',
    hora: '18h30',
    itens: ['2 fatias pão integral', '1 lata de atum (95 g)', '1 maçã'],
    kcal: 360,
    proteinaG: 31,
    nota: null,
  },
  {
    id: 'jantar',
    nome: 'Jantar',
    hora: '20h',
    itens: ['150 g carne magra cozida', '250 g batata', '300 g legumes', '1 col. chá azeite'],
    kcal: 620,
    proteinaG: 56,
    nota: null,
  },
  {
    id: 'ceia',
    nome: 'Ceia',
    hora: null,
    itens: ['25 g castanhas'],
    kcal: 160,
    proteinaG: 5,
    nota: null,
  },
]

/** Extra para dias de treino forte. Proteína (7 g) tirada do mockup aprovado. */
const PRE_TREINO: Refeicao = {
  id: 'pre_treino',
  nome: 'Antes do treino',
  hora: '16h30',
  itens: ['2 fatias de pão com mel', '1 banana'],
  kcal: 300,
  proteinaG: 7,
  nota: 'Extra de hoje',
}

export const TOLERANCIA_KCAL = 100
const KCAL_PRE_TREINO = 300
const KCAL_100G_ARROZ = 130
const MAX_PORCOES_ARROZ = 3
const KCAL_CEIA = 160
const KCAL_METADE_ARROZ_ALMOCO = 98
/** Arroz branco cozido: 2,7 g de proteína por 100 g. */
const PROTEINA_100G_ARROZ = 2.7
/** Metade do arroz do almoço = 75 g a menos. */
const PROTEINA_METADE_ARROZ_ALMOCO = 0.75 * PROTEINA_100G_ARROZ

/** Uma casa decimal, sem resíduo de arredondamento (64,10000001 → 64,1). */
const umaCasa = (n: number) => Math.round(n * 10) / 10

export type CardapioDoDia = {
  refeicoes: Refeicao[]
  totalKcal: number
  totalProteinaG: number
  /** Aviso quando nem os ajustes fecham a meta (ex.: "Faltam ~925 kcal: …"). */
  aviso: string | null
}

const numero = (n: number) => n.toLocaleString('pt-BR')
const somar = (refeicoes: Refeicao[], campo: 'kcal' | 'proteinaG') =>
  refeicoes.reduce((total, r) => total + r[campo], 0)

export function ajustarCardapio(metaKcal: number): CardapioDoDia {
  let refeicoes: Refeicao[] = CARDAPIO_BASE.map((r) => ({ ...r, itens: [...r.itens] }))
  let diferenca = metaKcal - somar(refeicoes, 'kcal')
  const dentroDaTolerancia = () => Math.abs(diferenca) <= TOLERANCIA_KCAL
  const mudar = (id: IdRefeicao, f: (r: Refeicao) => Refeicao) => {
    refeicoes = refeicoes.map((r) => (r.id === id ? f(r) : r))
  }
  let aviso: string | null = null

  if (diferenca > 0) {
    // (1) Pré-treino, entre o almoço e o lanche.
    if (!dentroDaTolerancia() && diferenca >= 200) {
      const posicao = refeicoes.findIndex((r) => r.id === 'lanche')
      refeicoes.splice(posicao, 0, { ...PRE_TREINO, itens: [...PRE_TREINO.itens] })
      diferenca -= KCAL_PRE_TREINO
    }

    // (2) Arroz no jantar, 100 g por vez.
    let porcoes = 0
    while (!dentroDaTolerancia() && diferenca >= 30 && porcoes < MAX_PORCOES_ARROZ) {
      porcoes++
      diferenca -= KCAL_100G_ARROZ
    }
    if (porcoes > 0) {
      const gramas = porcoes * 100
      mudar('jantar', (r) => ({
        ...r,
        itens: [...r.itens, `${gramas} g arroz cozido`],
        kcal: r.kcal + porcoes * KCAL_100G_ARROZ,
        proteinaG: umaCasa(r.proteinaG + porcoes * PROTEINA_100G_ARROZ),
        nota: `Extra de hoje: +${gramas} g de arroz`,
      }))
    }

    // (3) Ainda falta muito: completar durante a corrida.
    if (diferenca > TOLERANCIA_KCAL) {
      aviso = `Faltam ~${numero(Math.round(diferenca))} kcal: complete com géis/Tailwind durante a corrida e um lanche extra de carboidrato`
    }
  } else if (diferenca < 0) {
    // (1) Sem ceia.
    if (!dentroDaTolerancia()) {
      refeicoes = refeicoes.filter((r) => r.id !== 'ceia')
      diferenca += KCAL_CEIA
    }

    // (2) Metade do arroz do almoço.
    if (!dentroDaTolerancia()) {
      mudar('almoco', (r) => ({
        ...r,
        itens: r.itens.map((i) => (i === '150 g arroz cozido' ? '75 g arroz cozido' : i)),
        kcal: r.kcal - KCAL_METADE_ARROZ_ALMOCO,
        proteinaG: umaCasa(r.proteinaG - PROTEINA_METADE_ARROZ_ALMOCO),
        nota: 'Hoje: metade do arroz',
      }))
      diferenca += KCAL_METADE_ARROZ_ALMOCO
    }
  }

  return {
    refeicoes,
    totalKcal: somar(refeicoes, 'kcal'),
    totalProteinaG: umaCasa(somar(refeicoes, 'proteinaG')),
    aviso,
  }
}
