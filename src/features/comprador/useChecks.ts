import { useCallback, useEffect, useState } from 'react'

const CLAVE = 'justos:lista:checks'

function leer(): Record<string, boolean> {
  try {
    const v = JSON.parse(localStorage.getItem(CLAVE) ?? '{}')
    return v && typeof v === 'object' ? v : {}
  } catch {
    return {}
  }
}

/**
 * Checks de la lista de compra. Según el handoff NO van a la base: viven en este
 * dispositivo (localStorage) para no perderlos si se recarga. Se borran al terminar.
 */
export function useChecks() {
  const [checked, setChecked] = useState<Record<string, boolean>>(leer)

  useEffect(() => {
    localStorage.setItem(CLAVE, JSON.stringify(checked))
  }, [checked])

  const toggle = useCallback((clave: string) => setChecked((c) => ({ ...c, [clave]: !c[clave] })), [])
  const limpiar = useCallback(() => setChecked({}), [])

  return { checked, toggle, limpiar }
}
