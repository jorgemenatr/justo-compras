import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { keys } from './keys'

/** Lista pública (id + nombre) de usuarios activos para la pantalla de login. */
export function useEmpleadosLogin() {
  return useQuery({
    queryKey: keys.empleadosLogin,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('empleados_para_login')
      if (error) throw error
      return data
    },
  })
}
