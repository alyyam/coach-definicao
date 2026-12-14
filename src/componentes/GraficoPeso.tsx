import { useState, type PointerEvent } from 'react'
import { dataCurta, diasEntre } from '../util/datas'
import { escalaY } from '../util/eixo'
import { umaCasa } from '../util/numeros'

// Gráfico de peso em SVG feito à mão (visual: docs/design/Progresso.html).
// Pontos cinza = pesagem do dia; linha verde = tendência (média das últimas 7 pesagens).

export type PontoPeso = { dia: string; pesoKg: number; tendenciaKg: number }

const L = 322 // largura do viewBox
const A = 150 // altura do viewBox
const X0 = 6
const X1 = L - 36 // espaço à direita para os rótulos do eixo
const Y0 = 10
const Y1 = A - 10

export function GraficoPeso({
  pontos,
  inicio,
  fim,
  descricao,
}: {
  pontos: PontoPeso[]
  inicio: string
  fim: string
  /** Texto que o leitor de tela lê no lugar do desenho. */
  descricao: string
}) {
  const [ativo, setAtivo] = useState<number | null>(null)

  const escala = escalaY(pontos.flatMap((p) => [p.pesoKg, p.tendenciaKg]))
  const totalDias = Math.max(1, diasEntre(inicio, fim))
  const x = (dia: string) => X0 + (diasEntre(inicio, dia) / totalDias) * (X1 - X0)
  const y = (kg: number) => Y1 - ((kg - escala.min) / (escala.max - escala.min)) * (Y1 - Y0)
  const raio = totalDias <= 31 ? 3.5 : 2.5

  const linhaTendencia = pontos
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${x(p.dia).toFixed(1)} ${y(p.tendenciaKg).toFixed(1)}`)
    .join(' ')

  // Toque/mouse: destaca a pesagem mais próxima na horizontal.
  function aoMover(e: PointerEvent<SVGSVGElement>) {
    const caixa = e.currentTarget.getBoundingClientRect()
    const xNoDesenho = ((e.clientX - caixa.left) / caixa.width) * L
    let melhor = 0
    pontos.forEach((p, i) => {
      if (Math.abs(x(p.dia) - xNoDesenho) < Math.abs(x(pontos[melhor].dia) - xNoDesenho)) melhor = i
    })
    setAtivo(melhor)
  }

  const destaque = ativo === null ? null : pontos[ativo]

  return (
    <div className="relative">
      <svg
        role="img"
        aria-label={descricao}
        viewBox={`0 0 ${L} ${A}`}
        className="block h-auto w-full touch-pan-y"
        onPointerMove={aoMover}
        onPointerDown={aoMover}
        onPointerLeave={() => setAtivo(null)}
      >
        {/* Linhas de referência discretas */}
        <g className="stroke-borda" strokeWidth="1">
          {escala.marcas.map((m) => (
            <line key={m} x1={0} x2={X1 + 4} y1={y(m)} y2={y(m)} />
          ))}
        </g>
        <g className="fill-secundario" fontSize="11" textAnchor="end">
          {escala.marcas.map((m, i) => (
            <text key={m} x={L - 2} y={y(m) + 4}>
              {m.toLocaleString('pt-BR')}
              {i === 0 ? ' kg' : ''}
            </text>
          ))}
        </g>

        {destaque && (
          <line
            x1={x(destaque.dia)}
            x2={x(destaque.dia)}
            y1={Y0 - 6}
            y2={Y1 + 6}
            className="stroke-secundario"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
        )}

        <g className="fill-ponto-grafico">
          {pontos.map((p) => (
            <circle key={p.dia} cx={x(p.dia)} cy={y(p.pesoKg)} r={raio} />
          ))}
        </g>

        <path d={linhaTendencia} className="stroke-destaque" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />

        {destaque && (
          <>
            {/* Anel da cor do cartão separa o ponto destacado da linha */}
            <circle cx={x(destaque.dia)} cy={y(destaque.pesoKg)} r={raio + 2.5} className="fill-texto stroke-cartao" strokeWidth="2" />
            <circle cx={x(destaque.dia)} cy={y(destaque.tendenciaKg)} r={4} className="fill-destaque stroke-cartao" strokeWidth="2" />
          </>
        )}
      </svg>

      {destaque && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-2 -translate-x-1/2 -translate-y-full rounded-lg border border-borda-forte bg-elevado px-2.5 py-1.5 text-xs whitespace-nowrap shadow-lg"
          style={{ left: `${Math.min(80, Math.max(20, (x(destaque.dia) / L) * 100))}%` }}
        >
          <span className="text-secundario">{dataCurta(destaque.dia)} · </span>
          <strong className="text-texto">{umaCasa(destaque.pesoKg)} kg</strong>
          <span className="text-secundario"> · tendência {umaCasa(destaque.tendenciaKg)}</span>
        </div>
      )}
    </div>
  )
}
