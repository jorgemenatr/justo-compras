import { describe, expect, it } from 'vitest'
import type { CompraItem, Producto, Proveedor } from '../tipos'
import { agrupar, ETIQUETA_SIN_PROVEEDOR, nombreGrupo, prepararItems } from './agrupar'
import { abarrotes, carnes, item, verduras } from './fixtures'

describe('agrupar', () => {
  it('devuelve una lista vacía si no hay artículos', () => {
    expect(agrupar([])).toEqual([])
  })

  it('agrupa por proveedor y ordena grupos y artículos alfabéticamente (sin importar mayúsculas)', () => {
    const grupos = agrupar([
      item({ nombre: 'Tomate', proveedor: verduras }),
      item({ nombre: 'Bistec', proveedor: carnes }),
      item({ nombre: 'Cebolla', proveedor: verduras }),
      item({ nombre: 'Arroz', proveedor: abarrotes }),
    ])

    expect(grupos.map(nombreGrupo)).toEqual(['abarrotes el centro', 'Carnes La Ceiba', 'Verduras Don Pepe'])
    expect(grupos[2].items.map((i) => i.nombre)).toEqual(['Cebolla', 'Tomate'])
  })

  it('pone los artículos sin proveedor en un grupo "Sin proveedor" al final', () => {
    const grupos = agrupar([
      item({ nombre: 'Hielo' }),
      item({ nombre: 'Tomate', proveedor: verduras }),
      item({ nombre: 'Carbón' }),
    ])

    expect(grupos).toHaveLength(2)
    const ultimo = grupos.at(-1)!
    expect(ultimo.proveedor).toBeNull()
    expect(nombreGrupo(ultimo)).toBe(ETIQUETA_SIN_PROVEEDOR)
    expect(ultimo.items.map((i) => i.nombre)).toEqual(['Carbón', 'Hielo'])
  })

  it('no crea el grupo "Sin proveedor" si todos tienen proveedor', () => {
    const grupos = agrupar([item({ nombre: 'Tomate', proveedor: verduras })])
    expect(grupos.every((g) => g.proveedor !== null)).toBe(true)
  })

  it('agrupa por id de proveedor, no por nombre', () => {
    const otroConMismoNombre = { ...verduras, id: 'p-otro' }
    const grupos = agrupar([
      item({ nombre: 'A', proveedor: verduras }),
      item({ nombre: 'B', proveedor: otroConMismoNombre }),
    ])
    expect(grupos).toHaveLength(2)
  })

  it('ordena con números de forma natural', () => {
    const grupos = agrupar([
      item({ nombre: 'Charola 10', proveedor: carnes }),
      item({ nombre: 'Charola 2', proveedor: carnes }),
    ])
    expect(grupos[0].items.map((i) => i.nombre)).toEqual(['Charola 2', 'Charola 10'])
  })

  it('no modifica el arreglo de entrada', () => {
    const entrada = [item({ nombre: 'B', proveedor: carnes }), item({ nombre: 'A', proveedor: carnes })]
    const copia = [...entrada]
    agrupar(entrada)
    expect(entrada).toEqual(copia)
  })
})

describe('prepararItems', () => {
  const proveedores = [
    { id: 'p-verd', nombre: 'Verduras Don Pepe', telefono_whatsapp: '529990000001' },
  ] as Proveedor[]
  const productos = [
    { id: 'prod-tom', nombre: 'Tomate saladet', unidad: 'kg', categoria: 'Verduras', proveedor_id: 'p-verd' },
  ] as Producto[]
  const base = {
    compra_id: 'c1',
    comprado: false,
    creado_en: '2026-12-03T15:00:00Z',
    nota: null,
    producto_id: null,
    proveedor_id: null,
    texto_libre: null,
    unidad: null,
    registrado_por: 'u1',
  } satisfies Omit<CompraItem, 'id' | 'cantidad'>

  it('resuelve el producto, el proveedor y quién lo registró', () => {
    const [r] = prepararItems(
      [{ ...base, id: 'i1', cantidad: 2.5, producto_id: 'prod-tom', proveedor_id: 'p-verd', nota: '  bien rojos ' }],
      { productos, proveedores, perfiles: [{ id: 'u1', nombre: 'Ana' }] },
    )
    expect(r).toEqual({
      id: 'i1',
      nombre: 'Tomate saladet',
      cantidad: 2.5,
      unidad: 'kg',
      nota: 'bien rojos',
      categoria: 'Verduras',
      proveedor: { id: 'p-verd', nombre: 'Verduras Don Pepe', telefono_whatsapp: '529990000001' },
      registradoPor: 'Ana',
      comprado: false,
    })
  })

  it('usa el texto libre cuando no hay producto y deja proveedor en null', () => {
    const [r] = prepararItems([{ ...base, id: 'i2', cantidad: 3, texto_libre: ' Hielo ', unidad: 'bolsa' }], {
      productos,
      proveedores,
    })
    expect(r.nombre).toBe('Hielo')
    expect(r.unidad).toBe('bolsa')
    expect(r.proveedor).toBeNull()
    expect(r.registradoPor).toBeNull()
  })

  it('la unidad del item tiene prioridad sobre la del producto', () => {
    const [r] = prepararItems([{ ...base, id: 'i3', cantidad: 1, producto_id: 'prod-tom', unidad: 'caja' }], {
      productos,
      proveedores,
    })
    expect(r.unidad).toBe('caja')
  })

  it('convierte cantidades que llegan como string desde numeric', () => {
    const [r] = prepararItems([{ ...base, id: 'i4', cantidad: '1.50' as unknown as number, texto_libre: 'X' }], {
      productos,
      proveedores,
    })
    expect(r.cantidad).toBe(1.5)
  })
})
