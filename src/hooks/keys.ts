/** Query keys centralizadas para TanStack Query. */
export const keys = {
  empleadosLogin: ['empleados-login'] as const,
  perfil: (userId: string | undefined) => ['perfil', userId] as const,
  proveedores: ['proveedores'] as const,
  productos: ['productos'] as const,
  compraAbierta: ['compra-abierta'] as const,
  items: (compraId: string | undefined) => ['items', compraId] as const,
}
