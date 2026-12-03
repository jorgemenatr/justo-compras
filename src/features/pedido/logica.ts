// Lógica pura del flujo del empleado (sin React), igual que renderVals() del prototipo.

export type ProductoCatalogo = {
  id: string
  nombre: string
  unidad: string
  categoria: string | null
  paso: number
  proveedor: { id: string; nombre: string } | null
}

/** Lo que el empleado capturó de un producto. `qty` es texto, como en el input. */
export type EntradaCarrito = { qty: string; note: string }

/** Productos en el carrito, en el orden en que se agregaron. */
export type Carrito = Array<[productoId: string, entrada: EntradaCarrito]>

export const SIN_PROVEEDOR = 'Sin proveedor'

/** Minúsculas y sin acentos: "Jamón" ~ "jamon". */
export function normalizar(s: string | null | undefined): string {
  return (s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
}

/** Redondea a 2 decimales sin ceros de sobra: 1.50 -> "1.5". */
export function fmt(n: number): string {
  return String(Math.round(n * 100) / 100)
}

export function plural(n: number, uno: string, varios: string): string {
  return `${n} ${n === 1 ? uno : varios}`
}

/** Búsqueda por nombre o categoría, ignorando acentos y mayúsculas. */
export function filtrar(catalogo: ProductoCatalogo[], q: string): ProductoCatalogo[] {
  const t = normalizar(q).trim()
  if (!t) return catalogo
  return catalogo.filter((p) => normalizar(p.nombre).includes(t) || normalizar(p.categoria).includes(t))
}

export type GrupoCarrito = {
  proveedor: string
  items: Array<{ producto: ProductoCatalogo; entrada: EntradaCarrito }>
}

/** Agrupa el carrito por proveedor en orden de aparición (como el prototipo). */
export function agruparCarrito(carrito: Carrito, porId: Map<string, ProductoCatalogo>): GrupoCarrito[] {
  const grupos: GrupoCarrito[] = []
  for (const [id, entrada] of carrito) {
    const producto = porId.get(id)
    if (!producto) continue
    const nombre = producto.proveedor?.nombre ?? SIN_PROVEEDOR
    let g = grupos.find((x) => x.proveedor === nombre)
    if (!g) {
      g = { proveedor: nombre, items: [] }
      grupos.push(g)
    }
    g.items.push({ producto, entrada })
  }
  return grupos
}

/** "5 productos · 4 proveedores" */
export function resumenCarrito(productos: number, proveedores: number): string {
  return `${plural(productos, 'producto', 'productos')} · ${plural(proveedores, 'proveedor', 'proveedores')}`
}

/** "5 productos a 4 proveedores" */
export function resumenEnviado(productos: number, proveedores: number): string {
  return `${plural(productos, 'producto', 'productos')} a ${plural(proveedores, 'proveedor', 'proveedores')}`
}

/** Primer nombre para saludar: "Ana López" -> "Ana". */
export function primerNombre(nombre: string | null | undefined): string {
  return (nombre || 'equipo').trim().split(' ')[0]
}

/** Cantidad válida para guardar: número > 0. */
export function cantidadValida(qty: string): number | null {
  const n = parseFloat(qty)
  return n > 0 ? n : null
}
