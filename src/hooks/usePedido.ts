import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { Carrito, ProductoCatalogo } from '../features/pedido/logica'
import { supabase } from '../lib/supabase'
import { keys } from './keys'

const comparar = new Intl.Collator('es-MX', { sensitivity: 'base', numeric: true }).compare

/** Catálogo para pedir: productos activos con su proveedor usual, por nombre. */
export function useCatalogoPedido() {
  return useQuery({
    queryKey: keys.catalogoPedido,
    staleTime: 5 * 60_000,
    queryFn: async (): Promise<ProductoCatalogo[]> => {
      const { data, error } = await supabase
        .from('productos')
        .select('id, nombre, unidad, categoria, paso, proveedor:proveedores(id, nombre)')
        .eq('activo', true)
      if (error) throw error
      return data
        .map((p) => ({ ...p, paso: Number(p.paso) }))
        .sort((a, b) => comparar(a.nombre, b.nombre))
    },
  })
}

/** Envía el carrito como un pedido (RPC atómico). Devuelve el id del pedido. */
export function useEnviarPedido() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (carrito: Carrito) => {
      const items = carrito.map(([producto_id, e]) => ({
        producto_id,
        cantidad: Number(e.qty),
        nota: e.note.trim() || null,
      }))
      const { data, error } = await supabase.rpc('enviar_pedido', { p_items: items })
      if (error) throw error
      return data
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.pedidos }),
  })
}
