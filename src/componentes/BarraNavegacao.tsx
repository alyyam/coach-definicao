import type { ReactNode } from 'react'
import { NavLink } from 'react-router'

// Ícones copiados de docs/design/ (traço de 2 px, 24 × 24).
function Icone({ children }: { children: ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  )
}

const abas = [
  {
    para: '/',
    nome: 'Hoje',
    icone: <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  },
  {
    para: '/treino',
    nome: 'Treino',
    icone: <path d="M6 6v12M18 6v12M3 9v6M21 9v6M6 12h12" />,
  },
  {
    para: '/dieta',
    nome: 'Dieta',
    icone: <path d="M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21V3c-2 1-3.5 3.5-3.5 7v3H17" />,
  },
  {
    para: '/checkin',
    nome: 'Check-in',
    icone: (
      <>
        <rect x="5" y="4" width="14" height="17" rx="2" />
        <path d="M9 4V3h6v1M9 13l2 2 4-4" />
      </>
    ),
  },
  {
    para: '/progresso',
    nome: 'Progresso',
    icone: <path d="M3 20h18M6 16v-5M11 16V6M16 16v-8" />,
  },
]

export function BarraNavegacao() {
  return (
    <nav
      aria-label="Principal"
      className="sticky bottom-0 grid grid-cols-5 border-t border-borda bg-fundo-barra px-2 pt-2 pb-[max(8px,env(safe-area-inset-bottom))]"
    >
      {abas.map((aba) => (
        <NavLink
          key={aba.para}
          to={aba.para}
          // `end` no "/" para a aba Hoje não ficar acesa em todas as páginas.
          end={aba.para === '/'}
          // O NavLink coloca aria-current="page" sozinho na aba atual.
          className={({ isActive }) =>
            `flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl text-xs focus-visible:outline-2 focus-visible:outline-destaque ${
              isActive ? 'font-semibold text-destaque' : 'font-medium text-secundario hover:text-texto'
            }`
          }
        >
          <Icone>{aba.icone}</Icone>
          {aba.nome}
        </NavLink>
      ))}
    </nav>
  )
}
