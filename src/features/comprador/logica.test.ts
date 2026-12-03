import { describe, expect, it } from 'vitest'
import {
  estadoTarjeta,
  etiquetaPendientes,
  listaDeCompra,
  metaLista,
  SIN_PROVEEDOR,
  siguienteCantidad,
  type ItemComprador,
  type PedidoComprador,
} from './logica'

const M = { id: 'm', nombre: 'Mercado Lucas de Gálvez' }
const K = { id: 'k', nombre: 'Costco' }
const prods = {
  limon: { id: 'limon', nombre: 'Limón', unidad: 'kg', paso: 0.5 },
  leche: { id: 'leche', nombre: 'Leche entera', unidad: 'L', paso: 1 },
  tomate: { id: 'tomate', nombre: 'Tomate', unidad: 'kg', paso: 0.5 },
}
let n = 0
const item = (p: keyof typeof prods, cantidad: number, prov: string | null, quitado = false): ItemComprador => ({
  id: `i${++n}`,
  posicion: n,
  cantidad,
  nota: null,
  quitado,
  proveedor_id: prov,
  producto: prods[p],
})
const ped = (dep: string | null, estado: PedidoComprador['estado'], items: ItemComprador[]): PedidoComprador => ({
  id: `p${++n}`,
  estado,
  editado: false,
  creado_en: '2026-12-03T15:00:00Z',
  departamento: dep,
  autor: 'Ana López',
  items,
})

describe('estadoTarjeta', () => {
  it('aprobado > editado > por revisar', () => {
    expect(estadoTarjeta({ estado: 'aprobado', editado: true })).toBe('ok')
    expect(estadoTarjeta({ estado: 'enviado', editado: true })).toBe('ed')
    expect(estadoTarjeta({ estado: 'enviado', editado: false })).toBe('p')
  })
})

describe('listaDeCompra', () => {
  const pedidos = [
    ped('Barra', 'aprobado', [item('limon', 3, 'm'), item('leche', 12, 'k')]),
    ped('Meseros', 'aprobado', [item('limon', 1, 'm'), item('tomate', 2, 'm', true)]),
    ped('Cocina', 'enviado', [item('limon', 5, 'm')]),
    ped(null, 'aprobado', [item('tomate', 1.5, null), item('limon', 0.5, 'k')]),
  ]
  const grupos = listaDeCompra(pedidos, [M, K])

  it('suma el mismo producto con el mismo proveedor y junta quién lo pidió', () => {
    const limon = grupos.find((g) => g.proveedorId === 'm')!.lineas[0]
    expect(limon).toMatchObject({ nombre: 'Limón', cantidad: 4, para: ['Barra', 'Meseros'] })
  })
  it('ignora pedidos sin aprobar e items quitados', () => {
    expect(grupos.find((g) => g.proveedorId === 'm')!.lineas.map((l) => l.nombre)).toEqual(['Limón'])
  })
  it('mismo producto con otro proveedor va en otra línea; sin departamento usa el primer nombre', () => {
    expect(grupos.find((g) => g.proveedorId === 'k')!.lineas.map((l) => [l.nombre, l.cantidad, l.para])).toEqual([
      ['Leche entera', 12, ['Barra']],
      ['Limón', 0.5, ['Ana']],
    ])
  })
  it('proveedores por nombre y "Sin proveedor" al final', () => {
    expect(grupos.map((g) => g.proveedor)).toEqual(['Costco', 'Mercado Lucas de Gálvez', SIN_PROVEEDOR])
  })
})

describe('textos y cantidades', () => {
  it('etiquetas', () => {
    expect(etiquetaPendientes(1)).toBe('el pedido restante')
    expect(etiquetaPendientes(3)).toBe('los 3 pedidos restantes')
    expect(metaLista(4, 5)).toBe('4 pedidos · 5 proveedores')
  })
  it('siguienteCantidad no baja de un paso', () => {
    expect(siguienteCantidad(0.5, 0.5, -1)).toBe(0.5)
    expect(siguienteCantidad(2, 0.5, -1)).toBe(1.5)
    expect(siguienteCantidad(0.1 + 0.2, 1, 1)).toBe(1.3)
  })
})
