const numero = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 2 })

/** 2 -> "2", 1.5 -> "1.5", 0.25 -> "0.25" */
export function formatearCantidad(cantidad: number): string {
  return numero.format(cantidad)
}

/** "2 kg", "3 pz", "4" (si no hay unidad) */
export function cantidadConUnidad(cantidad: number, unidad: string | null): string {
  const u = unidad?.trim()
  return u ? `${formatearCantidad(cantidad)} ${u}` : formatearCantidad(cantidad)
}
