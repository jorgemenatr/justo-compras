import type { Enums, Tables } from './database.types'

export type Rol = Enums<'rol_usuario'>
export type Perfil = Tables<'profiles'>
export type Proveedor = Tables<'proveedores'>
export type Producto = Tables<'productos'>
export type Compra = Tables<'compras'>
export type CompraItem = Tables<'compra_items'>

export const ETIQUETA_ROL: Record<Rol, string> = {
  admin: 'Administrador',
  empleado: 'Empleado',
  comprador: 'Comprador',
}
