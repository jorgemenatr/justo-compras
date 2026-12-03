import type { Rol } from '../lib/tipos'

export type Seccion = {
  ruta: string
  etiqueta: string
  roles: readonly Rol[]
}

/** Secciones de la app y qué roles pueden entrar. Fuente única para guards y menú. */
export const SECCIONES = {
  // Flujo 1 (empleado-pedido.dc.html). Comprador y admin también pueden pedir.
  pedido: { ruta: '/pedido', etiqueta: 'Pedir', roles: ['admin', 'empleado', 'comprador'] },
  // Flujo 2 (comprador.dc.html).
  pedidos: { ruta: '/pedidos', etiqueta: 'Pedidos', roles: ['admin', 'comprador'] },
  catalogo: { ruta: '/catalogo', etiqueta: 'Catálogo', roles: ['admin'] },
  usuarios: { ruta: '/usuarios', etiqueta: 'Usuarios', roles: ['admin'] },
} as const satisfies Record<string, Seccion>

export function puedeEntrar(rol: Rol | undefined, seccion: Seccion): boolean {
  return !!rol && seccion.roles.includes(rol)
}

/** A dónde llega cada rol al abrir la app. */
export function rutaInicial(rol: Rol | undefined): string {
  return rol === 'admin' || rol === 'comprador' ? SECCIONES.pedidos.ruta : SECCIONES.pedido.ruta
}
