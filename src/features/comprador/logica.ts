// Lógica pura del flujo del comprador (renderVals() de comprador.dc.html).
import { plural } from '../pedido/logica'

export type ItemComprador = {
  id: string
  posicion: number
  cantidad: number
  nota: string | null
  quitado: boolean
  proveedor_id: string | null
  producto: { id: string; nombre: string; unidad: string; paso: number }
}

export type PedidoComprador = {
  id: string
  estado: 'enviado' | 'aprobado' | 'comprado'
  editado: boolean
  creado_en: string
  departamento: string | null
  autor: string
  items: ItemComprador[]
}

export type ProveedorOpcion = { id: string; nombre: string }

export const SIN_PROVEEDOR = 'Sin proveedor'

/** 'ok' = Aprobado (olivo), 'ed' = Editado (azul), 'p' = Por revisar (rosa). */
export function estadoTarjeta(p: Pick<PedidoComprador, 'estado' | 'editado'>): 'ok' | 'ed' | 'p' {
  if (p.estado !== 'enviado') return 'ok'
  return p.editado ? 'ed' : 'p'
}

export function vivos(p: PedidoComprador): ItemComprador[] {
  return p.items.filter((i) => !i.quitado)
}

/** "el pedido restante" / "los 3 pedidos restantes" */
export function etiquetaPendientes(n: number): string {
  return n === 1 ? 'el pedido restante' : `los ${n} pedidos restantes`
}

/** Para el − / +: nunca baja de un paso; redondea a centésimas. */
export function siguienteCantidad(actual: number, paso: number, dir: 1 | -1): number {
  const n = dir === 1 ? actual + paso : Math.max(paso, actual - paso)
  return Math.round(n * 100) / 100
}

export type LineaLista = {
  /** proveedor|producto: también es la llave del check en localStorage. */
  clave: string
  productoId: string
  nombre: string
  unidad: string
  cantidad: number
  para: string[]
}

export type GrupoLista = { proveedorId: string | null; proveedor: string; lineas: LineaLista[] }

/**
 * Lista de compra: items no quitados de pedidos aprobados, sumados por
 * proveedor + producto. Proveedores por nombre ("Sin proveedor" al final);
 * líneas en el orden en que aparecen en los pedidos.
 */
export function listaDeCompra(pedidos: PedidoComprador[], proveedores: ProveedorOpcion[]): GrupoLista[] {
  const nombreProv = new Map(proveedores.map((p) => [p.id, p.nombre]))
  const grupos = new Map<string, GrupoLista>()

  for (const pedido of pedidos) {
    if (pedido.estado !== 'aprobado') continue
    const quien = pedido.departamento ?? pedido.autor.split(' ')[0]
    for (const it of vivos(pedido)) {
      const gk = it.proveedor_id ?? ''
      let g = grupos.get(gk)
      if (!g) {
        g = {
          proveedorId: it.proveedor_id,
          proveedor: (it.proveedor_id && nombreProv.get(it.proveedor_id)) || SIN_PROVEEDOR,
          lineas: [],
        }
        grupos.set(gk, g)
      }
      const clave = `${gk}|${it.producto.id}`
      let l = g.lineas.find((x) => x.clave === clave)
      if (!l) {
        l = { clave, productoId: it.producto.id, nombre: it.producto.nombre, unidad: it.producto.unidad, cantidad: 0, para: [] }
        g.lineas.push(l)
      }
      l.cantidad = Math.round((l.cantidad + it.cantidad) * 100) / 100
      if (!l.para.includes(quien)) l.para.push(quien)
    }
  }

  const comparar = new Intl.Collator('es-MX', { sensitivity: 'base' }).compare
  return [...grupos.values()].sort((a, b) => {
    if (!a.proveedorId) return 1
    if (!b.proveedorId) return -1
    return comparar(a.proveedor, b.proveedor)
  })
}

/** "4 pedidos · 5 proveedores" */
export function metaLista(pedidos: number, proveedores: number): string {
  return `${plural(pedidos, 'pedido', 'pedidos')} · ${plural(proveedores, 'proveedor', 'proveedores')}`
}
