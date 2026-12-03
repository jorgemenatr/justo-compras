import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { ItemComprador, PedidoComprador } from '../features/comprador/logica'
import { supabase } from '../lib/supabase'
import { keys } from './keys'

/** Pedidos que aún no se compran (enviados y aprobados), del más antiguo al más nuevo. */
export function usePedidosDelDia() {
  return useQuery({
    queryKey: keys.pedidos,
    // Llegan pedidos nuevos mientras el comprador revisa.
    refetchInterval: 20_000,
    queryFn: async (): Promise<PedidoComprador[]> => {
      const { data, error } = await supabase
        .from('pedidos')
        .select(
          `id, estado, editado, creado_en, departamento,
           autor:profiles!pedidos_creado_por_fkey(nombre),
           items:pedido_items(id, posicion, cantidad, nota, quitado, proveedor_id,
             producto:productos(id, nombre, unidad, paso))`,
        )
        .neq('estado', 'comprado')
        .order('creado_en')
      if (error) throw error
      return data.map((p) => ({
        id: p.id,
        estado: p.estado,
        editado: p.editado,
        creado_en: p.creado_en,
        departamento: p.departamento,
        autor: p.autor?.nombre ?? '',
        items: p.items
          .map((i) => ({
            ...i,
            cantidad: Number(i.cantidad),
            producto: { ...i.producto, paso: Number(i.producto.paso) },
          }))
          .sort((a, b) => a.posicion - b.posicion),
      }))
    },
  })
}

type Cambio = Partial<Pick<ItemComprador, 'cantidad' | 'proveedor_id' | 'quitado'>>
type CambioPedido = Partial<Pick<PedidoComprador, 'estado' | 'editado'>>

/** Aplica un cambio local optimista y devuelve cómo deshacerlo. */
function useOptimista() {
  const qc = useQueryClient()
  return async (f: (pedidos: PedidoComprador[]) => PedidoComprador[]) => {
    await qc.cancelQueries({ queryKey: keys.pedidos })
    const antes = qc.getQueryData<PedidoComprador[]>(keys.pedidos)
    if (antes) qc.setQueryData(keys.pedidos, f(antes))
    return { antes }
  }
}

function useRevertir() {
  const qc = useQueryClient()
  return {
    onError: (_e: unknown, _v: unknown, ctx?: { antes?: PedidoComprador[] }) => {
      if (ctx?.antes) qc.setQueryData(keys.pedidos, ctx.antes)
    },
    onSettled: () => qc.invalidateQueries({ queryKey: keys.pedidos }),
  }
}

const parchePedido = (id: string, cambio: CambioPedido) => (ps: PedidoComprador[]) =>
  ps.map((p) => (p.id === id ? { ...p, ...cambio } : p))

/** Cambia cantidad, proveedor o "quitado" de un item (solo pedidos sin aprobar; RLS lo exige). */
export function useCambiarItem() {
  const optimista = useOptimista()
  return useMutation({
    mutationFn: async ({ itemId, cambio }: { pedidoId: string; itemId: string; cambio: Cambio }) => {
      const { data, error } = await supabase.from('pedido_items').update(cambio).eq('id', itemId).select('id')
      if (error) throw error
      if (!data.length) throw new Error('El pedido ya no se puede editar')
    },
    onMutate: ({ pedidoId, itemId, cambio }) =>
      optimista((ps) =>
        ps.map((p) =>
          p.id !== pedidoId
            ? p
            : { ...p, editado: true, items: p.items.map((i) => (i.id === itemId ? { ...i, ...cambio } : i)) },
        ),
      ),
    ...useRevertir(),
  })
}

export function useAprobarPedido() {
  const optimista = useOptimista()
  return useMutation({
    mutationFn: async (pedidoId: string) => {
      const { error } = await supabase.rpc('aprobar_pedido', { p_pedido_id: pedidoId })
      if (error) throw error
    },
    onMutate: (id) => optimista(parchePedido(id, { estado: 'aprobado' })),
    ...useRevertir(),
  })
}

export function useReabrirPedido() {
  const optimista = useOptimista()
  return useMutation({
    mutationFn: async (pedidoId: string) => {
      const { error } = await supabase.rpc('reabrir_pedido', { p_pedido_id: pedidoId })
      if (error) throw error
    },
    onMutate: (id) => optimista(parchePedido(id, { estado: 'enviado' })),
    ...useRevertir(),
  })
}

/** Al terminar la compra: los pedidos aprobados pasan a "comprado". */
export function useTerminarCompra() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (pedidoIds: string[]) => {
      const { data, error } = await supabase.rpc('marcar_pedidos_comprados', { p_pedido_ids: pedidoIds })
      if (error) throw error
      return data
    },
    onSettled: () => qc.invalidateQueries({ queryKey: keys.pedidos }),
  })
}
