import { useMemo } from 'react'
import { useCatalogoPedido } from '../../hooks/usePedido'
import { usePedido } from './contexto'
import type { Carrito, ProductoCatalogo } from './logica'

/**
 * Catálogo + índice por id + el carrito sin productos que ya no existan
 * (por si el admin desactivó alguno mientras estaba en el carrito).
 */
export function useCatalogoIndexado() {
  const catalogo = useCatalogoPedido()
  const { carrito } = usePedido()

  return useMemo(() => {
    const porId = new Map<string, ProductoCatalogo>((catalogo.data ?? []).map((p) => [p.id, p]))
    const vigente: Carrito = catalogo.data ? carrito.filter(([id]) => porId.has(id)) : carrito
    return { catalogo, porId, carrito: vigente }
  }, [catalogo, carrito])
}
