// Íconos del prototipo (trazo de una sola línea, mismo grosor). Decorativos: aria-hidden.
const base = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  'aria-hidden': true,
} as const

export function IconoCarrito() {
  return (
    <svg width="22" height="22" {...base} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 4h2l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.1L21 8H6.2" />
      <circle cx="9.5" cy="20" r="1.3" />
      <circle cx="17" cy="20" r="1.3" />
    </svg>
  )
}

export function IconoBuscar({ className }: { className?: string }) {
  return (
    <svg width="18" height="18" {...base} strokeWidth="2" strokeLinecap="round" className={className}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  )
}

export function IconoPalomita() {
  return (
    <svg width="16" height="16" {...base} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  )
}

export function IconoAtras() {
  return (
    <svg width="22" height="22" {...base} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 5l-7 7 7 7" />
    </svg>
  )
}

/** El local con toldo: marca de proveedor. */
export function IconoTienda({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} {...base} strokeWidth="1.8" strokeLinejoin="round">
      <path d="M4 10v10h16V10M3 10l2-6h14l2 6zM10 20v-5h4v5" />
    </svg>
  )
}

export function IconoEditar() {
  return (
    <svg width="19" height="19" {...base} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 20h4L19 9l-4-4L4 16z" />
    </svg>
  )
}

export function IconoBasura() {
  return (
    <svg width="19" height="19" {...base} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 7h16M10 7V4h4v3M6 7l1 13h10l1-13" />
    </svg>
  )
}

export function IconoCerrar() {
  return (
    <svg width="18" height="18" {...base} strokeWidth="2" strokeLinecap="round">
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  )
}

export function IconoMenos() {
  return (
    <svg width="20" height="20" {...base} strokeWidth="2.2" strokeLinecap="round">
      <path d="M5 12h14" />
    </svg>
  )
}

export function IconoMas() {
  return (
    <svg width="20" height="20" {...base} strokeWidth="2.2" strokeLinecap="round">
      <path d="M12 5v14M5 12h14" />
    </svg>
  )
}
