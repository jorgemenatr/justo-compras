import type { Rol } from '../lib/tipos'

export type Seccion = {
  ruta: string
  etiqueta: string
  roles: readonly Rol[]
}

/** Secciones de la app y qué roles pueden entrar. Fuente única para guards y menú. */
export const SECCIONES = {
  compra: { ruta: '/', etiqueta: 'Compra', roles: ['admin', 'empleado', 'comprador'] },
  checklist: { ruta: '/checklist', etiqueta: 'Lista', roles: ['admin', 'comprador'] },
  catalogo: { ruta: '/catalogo', etiqueta: 'Catálogo', roles: ['admin'] },
  usuarios: { ruta: '/usuarios', etiqueta: 'Usuarios', roles: ['admin'] },
} as const satisfies Record<string, Seccion>

export function puedeEntrar(rol: Rol | undefined, seccion: Seccion): boolean {
  return !!rol && seccion.roles.includes(rol)
}
