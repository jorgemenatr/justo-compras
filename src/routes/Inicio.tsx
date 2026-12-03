import { Navigate } from 'react-router'
import { useAuth } from '../features/auth/useAuth'
import { rutaInicial } from './permisos'

/** "/" manda a cada rol a su pantalla principal. */
export function Inicio() {
  const { perfil } = useAuth()
  return <Navigate to={rutaInicial(perfil?.rol)} replace />
}
