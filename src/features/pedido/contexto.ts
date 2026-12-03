import { createContext, useContext } from 'react'
import type { Carrito, EntradaCarrito } from './logica'

export type PedidoContexto = {
  carrito: Carrito
  enCarrito: (productoId: string) => EntradaCarrito | undefined
  guardar: (productoId: string, entrada: EntradaCarrito) => void
  quitar: (productoId: string) => void
  vaciar: () => void
  /** Texto de búsqueda (se conserva al ir y volver del carrito). */
  q: string
  setQ: (q: string) => void
  /** Producto con la hoja de cantidad abierta. */
  hoja: string | null
  abrirHoja: (productoId: string) => void
  cerrarHoja: () => void
  /** Nombre del producto recién agregado (toast, 2 s). */
  toast: string
  /** El ícono del carrito hace "bump" (600 ms). */
  bump: boolean
  avisarAgregado: (nombre: string) => void
}

export const Contexto = createContext<PedidoContexto | null>(null)

export function usePedido(): PedidoContexto {
  const ctx = useContext(Contexto)
  if (!ctx) throw new Error('usePedido debe usarse dentro de <PedidoProvider>')
  return ctx
}
