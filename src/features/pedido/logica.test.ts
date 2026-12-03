import { describe, expect, it } from 'vitest'
import {
  agruparCarrito,
  cantidadValida,
  filtrar,
  fmt,
  primerNombre,
  resumenCarrito,
  resumenEnviado,
  SIN_PROVEEDOR,
  type ProductoCatalogo,
} from './logica'

const M = { id: 'm', nombre: 'Mercado Lucas de Gálvez' }
const P = { id: 'p', nombre: 'Panadería La Espiga' }
const prod = (id: string, nombre: string, categoria: string, proveedor = M): ProductoCatalogo => ({
  id,
  nombre,
  unidad: 'kg',
  categoria,
  paso: 0.5,
  proveedor,
})
const catalogo = [
  prod('tomate', 'Tomate', 'Verdura'),
  prod('jamon', 'Jamón de pavo', 'Carnes frías'),
  prod('pan', 'Pan baguette', 'Panadería', P),
]

describe('filtrar', () => {
  it('sin búsqueda devuelve todo', () => {
    expect(filtrar(catalogo, '  ')).toHaveLength(3)
  })
  it('ignora acentos y mayúsculas en nombre y categoría', () => {
    expect(filtrar(catalogo, 'JAMON').map((p) => p.id)).toEqual(['jamon'])
    expect(filtrar(catalogo, 'panaderia').map((p) => p.id)).toEqual(['pan'])
    expect(filtrar(catalogo, 'verdúra').map((p) => p.id)).toEqual(['tomate'])
  })
})

describe('agruparCarrito', () => {
  it('agrupa por proveedor en orden de aparición y salta productos que ya no existen', () => {
    const porId = new Map(catalogo.map((p) => [p.id, p]))
    const grupos = agruparCarrito(
      [
        ['pan', { qty: '12', note: '' }],
        ['tomate', { qty: '2', note: 'Bien rojos' }],
        ['borrado', { qty: '1', note: '' }],
        ['jamon', { qty: '1.5', note: '' }],
      ],
      porId,
    )
    expect(grupos.map((g) => g.proveedor)).toEqual([P.nombre, M.nombre])
    expect(grupos[1].items.map((i) => i.producto.id)).toEqual(['tomate', 'jamon'])
  })
  it('usa "Sin proveedor" si el producto no tiene', () => {
    const p = { ...prod('x', 'Hielo', 'Otros'), proveedor: null }
    expect(agruparCarrito([['x', { qty: '1', note: '' }]], new Map([['x', p]]))[0].proveedor).toBe(SIN_PROVEEDOR)
  })
})

describe('textos', () => {
  it('resúmenes en singular y plural', () => {
    expect(resumenCarrito(1, 1)).toBe('1 producto · 1 proveedor')
    expect(resumenCarrito(5, 4)).toBe('5 productos · 4 proveedores')
    expect(resumenEnviado(5, 4)).toBe('5 productos a 4 proveedores')
  })
  it('primer nombre con respaldo', () => {
    expect(primerNombre('Ana López')).toBe('Ana')
    expect(primerNombre('')).toBe('equipo')
  })
  it('fmt y cantidadValida', () => {
    expect(fmt(1.5000001)).toBe('1.5')
    expect(fmt(0.1 + 0.2)).toBe('0.3')
    expect(cantidadValida('0')).toBeNull()
    expect(cantidadValida('')).toBeNull()
    expect(cantidadValida('2.5')).toBe(2.5)
  })
})
