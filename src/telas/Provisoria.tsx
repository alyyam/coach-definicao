import type { ReactNode } from 'react'

// Tela provisória: só o título, até cada tela de verdade ser feita.
export function Provisoria({ titulo, children }: { titulo: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <h1 className="font-titulo text-[32px] leading-tight font-bold">{titulo}</h1>
      <p className="text-secundario">Em construção.</p>
      {children}
    </div>
  )
}
