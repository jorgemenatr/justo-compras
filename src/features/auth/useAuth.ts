import { useContext } from 'react'
import { Contexto } from './contexto'

export function useAuth() {
  const ctx = useContext(Contexto)
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>')
  return ctx
}
