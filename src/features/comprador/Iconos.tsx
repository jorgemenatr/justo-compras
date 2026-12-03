const base = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'aria-hidden': true } as const

export function IconoChevron({ arriba }: { arriba: boolean }) {
  return (
    <svg width="20" height="20" {...base} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      className={arriba ? 'jc-chev up' : 'jc-chev'}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

export function IconoMenosChico() {
  return (
    <svg width="16" height="16" {...base} strokeWidth="2.4" strokeLinecap="round">
      <path d="M5 12h14" />
    </svg>
  )
}

export function IconoMasChico() {
  return (
    <svg width="16" height="16" {...base} strokeWidth="2.4" strokeLinecap="round">
      <path d="M12 5v14M5 12h14" />
    </svg>
  )
}
