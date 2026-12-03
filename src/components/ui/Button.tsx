import type { ButtonHTMLAttributes } from 'react'

type Variante = 'primario' | 'secundario' | 'fantasma' | 'peligro'
type Tamano = 'md' | 'lg'

const VARIANTES: Record<Variante, string> = {
  primario: 'bg-emerald-600 text-white hover:bg-emerald-700 active:bg-emerald-800',
  secundario: 'bg-white text-slate-900 ring-1 ring-slate-300 hover:bg-slate-100 active:bg-slate-200',
  fantasma: 'text-slate-700 hover:bg-slate-100 active:bg-slate-200',
  peligro: 'bg-red-600 text-white hover:bg-red-700 active:bg-red-800',
}

const TAMANOS: Record<Tamano, string> = {
  md: 'h-11 px-4 text-base',
  lg: 'h-14 px-6 text-lg',
}

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variante?: Variante
  tamano?: Tamano
  anchoCompleto?: boolean
}

export function Button({
  variante = 'primario',
  tamano = 'md',
  anchoCompleto = false,
  className = '',
  type = 'button',
  ...props
}: Props) {
  return (
    <button
      type={type}
      className={[
        'inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-colors',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600',
        'disabled:pointer-events-none disabled:opacity-50',
        VARIANTES[variante],
        TAMANOS[tamano],
        anchoCompleto ? 'w-full' : '',
        className,
      ].join(' ')}
      {...props}
    />
  )
}
