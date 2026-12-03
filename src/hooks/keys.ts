/** Query keys centralizadas para TanStack Query. */
export const keys = {
  perfil: (userId: string | undefined) => ['perfil', userId] as const,
  proveedores: ['proveedores'] as const,
  productos: ['productos'] as const,
  /** Productos activos con su proveedor, para el flujo del empleado. */
  catalogoPedido: ['catalogo-pedido'] as const,
  pedidos: ['pedidos'] as const,
}
