import { useEffect } from 'react'

export const PIN_MIN = 4
export const PIN_MAX = 6

type Props = {
  valor: string
  onCambio: (valor: string) => void
  onEnviar: () => void
  deshabilitado?: boolean
}

const TECLAS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'] as const

/** Teclado numérico grande en pantalla (también acepta el teclado físico). */
export function PinPad({ valor, onCambio, onEnviar, deshabilitado = false }: Props) {
  const puedeEnviar = valor.length >= PIN_MIN && !deshabilitado

  const agregar = (d: string) => {
    if (!deshabilitado && valor.length < PIN_MAX) onCambio(valor + d)
  }
  const borrar = () => {
    if (!deshabilitado) onCambio(valor.slice(0, -1))
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) agregar(e.key)
      else if (e.key === 'Backspace') borrar()
      else if (e.key === 'Enter' && puedeEnviar) onEnviar()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const tecla =
    'flex h-16 items-center justify-center rounded-2xl text-2xl font-semibold transition-colors select-none ' +
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ' +
    'disabled:opacity-40'

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex h-6 items-center gap-3" aria-label={`${valor.length} dígitos`}>
        {Array.from({ length: PIN_MAX }, (_, i) => (
          <span
            key={i}
            className={[
              'size-4 rounded-full transition-colors',
              i < valor.length ? 'bg-slate-900' : i < PIN_MIN ? 'bg-slate-300' : 'bg-slate-200',
            ].join(' ')}
          />
        ))}
      </div>

      <div className="grid w-full max-w-xs grid-cols-3 gap-3">
        {TECLAS.map((d) => (
          <button
            key={d}
            type="button"
            className={`${tecla} bg-white ring-1 ring-slate-200 active:bg-slate-200`}
            onClick={() => agregar(d)}
            disabled={deshabilitado}
          >
            {d}
          </button>
        ))}
        <button
          type="button"
          className={`${tecla} text-base text-slate-600 active:bg-slate-200`}
          onClick={borrar}
          disabled={deshabilitado || valor.length === 0}
          aria-label="Borrar"
        >
          ⌫
        </button>
        <button
          type="button"
          className={`${tecla} bg-white ring-1 ring-slate-200 active:bg-slate-200`}
          onClick={() => agregar('0')}
          disabled={deshabilitado}
        >
          0
        </button>
        <button
          type="button"
          className={`${tecla} bg-emerald-600 text-base text-white active:bg-emerald-800`}
          onClick={onEnviar}
          disabled={!puedeEnviar}
        >
          Entrar
        </button>
      </div>
    </div>
  )
}
