import type { Session } from '@supabase/supabase-js'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { keys } from '../../hooks/keys'
import { supabase } from '../../lib/supabase'
import { Contexto, type AuthContexto } from './contexto'

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [session, setSession] = useState<Session | null | undefined>(undefined)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_evento, nueva) => setSession(nueva))
    return () => data.subscription.unsubscribe()
  }, [])

  const userId = session?.user.id
  const perfilQuery = useQuery({
    queryKey: keys.perfil(userId),
    enabled: !!userId,
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.from('profiles').select('*').eq('id', userId!).maybeSingle()
      if (error) throw error
      return data
    },
  })

  const cerrarSesion = useCallback(async () => {
    await supabase.auth.signOut({ scope: 'local' })
    queryClient.clear()
  }, [queryClient])

  const valor = useMemo<AuthContexto>(
    () => ({
      session,
      perfil: userId ? perfilQuery.data : null,
      cargando: session === undefined || (!!userId && perfilQuery.isPending),
      cerrarSesion,
    }),
    [session, userId, perfilQuery.data, perfilQuery.isPending, cerrarSesion],
  )

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>
}
