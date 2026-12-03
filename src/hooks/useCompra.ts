import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { keys } from './keys'

/** La compra abierta (se crea si no existe). */
export function useCompraAbierta() {
  return useQuery({
    queryKey: keys.compraAbierta,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('obtener_o_crear_compra_abierta')
      if (error) throw error
      return data
    },
  })
}

/** Items de una compra. */
export function useItems(compraId: string | undefined) {
  return useQuery({
    queryKey: keys.items(compraId),
    enabled: !!compraId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('compra_items')
        .select('*')
        .eq('compra_id', compraId!)
        .order('creado_en')
      if (error) throw error
      return data
    },
  })
}
