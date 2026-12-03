import type { ReactNode } from 'react'
import { Navigate, Outlet } from 'react-router'
import { Aviso } from '../components/ui/Aviso'
import { Button } from '../components/ui/Button'
import { PantallaCarga } from '../components/ui/Spinner'
import { useAuth } from '../features/auth/useAuth'
import { puedeEntrar, rutaInicial, type Seccion } from './permisos'

/** Exige sesión y un perfil activo. Sin hijos, renderiza las rutas anidadas. */
export function RequireAuth({ children }: { children?: ReactNode }) {
  const { session, perfil, cargando, cerrarSesion } = useAuth()

  if (cargando) return <PantallaCarga />
  if (!session) return <Navigate to="/login" replace />

  if (!perfil || !perfil.activo) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-4 px-4">
        <Aviso tipo="error">Tu usuario está desactivado. Habla con un administrador.</Aviso>
        <Button variante="secundario" onClick={cerrarSesion}>
          Cerrar sesión
        </Button>
      </main>
    )
  }

  return children ?? <Outlet />
}

/** Exige que el rol del usuario pueda entrar a la sección; si no, regresa al inicio. */
export function RequireRol({ seccion, children }: { seccion: Seccion; children?: ReactNode }) {
  const { perfil } = useAuth()
  if (!puedeEntrar(perfil?.rol, seccion)) return <Navigate to={rutaInicial(perfil?.rol)} replace />
  return children ?? <Outlet />
}
