import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { keys } from './keys'

export function useProveedores() {
  return useQuery({
    queryKey: keys.proveedores,
    queryFn: async () => {
      const { data, error } = await supabase.from('proveedores').select('*').order('nombre')
      if (error) throw error
      return data
    },
  })
}

export function useProductos() {
  return useQuery({
    queryKey: keys.productos,
    queryFn: async () => {
      const { data, error } = await supabase.from('productos').select('*').order('nombre')
      if (error) throw error
      return data
    },
  })
}
