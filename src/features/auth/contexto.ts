import type { Session } from '@supabase/supabase-js'
import { createContext } from 'react'
import type { Perfil } from '../../lib/tipos'

export type AuthContexto = {
  /** undefined = todavía no se sabe (cargando la sesión guardada). */
  session: Session | null | undefined
  perfil: Perfil | null | undefined
  cargando: boolean
  cerrarSesion: () => Promise<void>
}

export const Contexto = createContext<AuthContexto | null>(null)
