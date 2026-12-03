import type { ReactNode } from 'react'

type Tipo = 'error' | 'info' | 'exito'

const ESTILOS: Record<Tipo, string> = {
  error: 'bg-red-50 text-red-800 ring-red-200',
  info: 'bg-sky-50 text-sky-800 ring-sky-200',
  exito: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
}

export function Aviso({ tipo = 'info', children }: { tipo?: Tipo; children: ReactNode }) {
  return (
    <div
      role={tipo === 'error' ? 'alert' : 'status'}
      className={`rounded-xl px-4 py-3 text-sm ring-1 ${ESTILOS[tipo]}`}
    >
      {children}
    </div>
  )
}
