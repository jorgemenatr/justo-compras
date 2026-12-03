import type { Perfil, Producto, Proveedor } from '../tipos'

/** Datos mínimos de un proveedor para exportar. */
export type ProveedorExport = Pick<Proveedor, 'id' | 'nombre' | 'telefono_whatsapp'>

/** Un artículo ya "resuelto" (con nombre de producto, proveedor, etc.). */
export type ItemExport = {
  id: string
  nombre: string
  cantidad: number
  unidad: string | null
  nota: string | null
  categoria: string | null
  proveedor: ProveedorExport | null
  registradoPor: string | null
  comprado: boolean
}

export type GrupoProveedor = {
  /** null = grupo "Sin proveedor". */
  proveedor: ProveedorExport | null
  items: ItemExport[]
}

export const ETIQUETA_SIN_PROVEEDOR = 'Sin proveedor'

const comparar = new Intl.Collator('es-MX', { sensitivity: 'base', numeric: true }).compare

/**
 * Fila de origen de un artículo. Hoy la arma la lista de compra a partir de
 * pedido_items (sumados por proveedor + producto); texto_libre queda para
 * artículos fuera del catálogo.
 */
export type ItemFuente = {
  id: string
  producto_id: string | null
  texto_libre: string | null
  proveedor_id: string | null
  cantidad: number
  unidad: string | null
  nota: string | null
  registrado_por: string
  comprado: boolean
}

/**
 * Convierte las filas de origen en ItemExport, resolviendo producto,
 * proveedor y quién lo registró a partir de los catálogos ya cargados.
 */
export function prepararItems(
  items: ItemFuente[],
  catalogos: {
    productos: Producto[]
    proveedores: Proveedor[]
    perfiles?: Pick<Perfil, 'id' | 'nombre'>[]
  },
): ItemExport[] {
  const productos = new Map(catalogos.productos.map((p) => [p.id, p]))
  const proveedores = new Map(catalogos.proveedores.map((p) => [p.id, p]))
  const perfiles = new Map((catalogos.perfiles ?? []).map((p) => [p.id, p.nombre]))

  return items.map((item) => {
    const producto = item.producto_id ? productos.get(item.producto_id) : undefined
    const proveedor = item.proveedor_id ? proveedores.get(item.proveedor_id) : undefined

    return {
      id: item.id,
      nombre: producto?.nombre ?? item.texto_libre?.trim() ?? '(sin nombre)',
      cantidad: Number(item.cantidad),
      unidad: item.unidad ?? producto?.unidad ?? null,
      nota: item.nota?.trim() || null,
      categoria: producto?.categoria ?? null,
      proveedor: proveedor
        ? { id: proveedor.id, nombre: proveedor.nombre, telefono_whatsapp: proveedor.telefono_whatsapp }
        : null,
      registradoPor: perfiles.get(item.registrado_por) ?? null,
      comprado: item.comprado,
    }
  })
}

/**
 * Agrupa los artículos por proveedor.
 * - Grupos ordenados alfabéticamente; "Sin proveedor" siempre al final.
 * - Artículos ordenados por nombre dentro de cada grupo.
 * - No se crean grupos vacíos.
 */
export function agrupar(items: ItemExport[]): GrupoProveedor[] {
  const grupos = new Map<string, GrupoProveedor>()
  const sinProveedor: ItemExport[] = []

  for (const item of items) {
    if (!item.proveedor) {
      sinProveedor.push(item)
      continue
    }
    const grupo = grupos.get(item.proveedor.id)
    if (grupo) grupo.items.push(item)
    else grupos.set(item.proveedor.id, { proveedor: item.proveedor, items: [item] })
  }

  const porNombre = (a: ItemExport, b: ItemExport) => comparar(a.nombre, b.nombre)

  const resultado = [...grupos.values()]
    .sort((a, b) => comparar(a.proveedor!.nombre, b.proveedor!.nombre))
    .map((g) => ({ ...g, items: [...g.items].sort(porNombre) }))

  if (sinProveedor.length > 0) {
    resultado.push({ proveedor: null, items: [...sinProveedor].sort(porNombre) })
  }

  return resultado
}

/** Nombre a mostrar del grupo. */
export function nombreGrupo(grupo: GrupoProveedor): string {
  return grupo.proveedor?.nombre ?? ETIQUETA_SIN_PROVEEDOR
}
