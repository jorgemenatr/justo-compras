import { describe, expect, it } from 'vitest'
import { read, utils, write } from 'xlsx'
import { agrupar } from './agrupar'
import { construirLibro, nombreArchivo, nombreHoja } from './excel'
import { carnes, item, verduras } from './fixtures'

describe('nombreArchivo', () => {
  it('usa la fecha de Mérida (no UTC)', () => {
    // 2026-12-04 03:00 UTC = 2026-12-03 21:00 en Mérida
    expect(nombreArchivo('2026-12-04T03:00:00Z')).toBe('compra_2026-12-03.xlsx')
  })
})

describe('nombreHoja', () => {
  it('quita caracteres inválidos, recorta a 31 y evita duplicados', () => {
    const usados = new Set(['resumen'])
    expect(nombreHoja('Resumen', usados)).toBe('Resumen (2)')
    expect(nombreHoja('Frutas/Verduras: [Mayoreo]', usados)).toBe('Frutas Verduras Mayoreo')
    const largo = 'Distribuidora de Abarrotes y Desechables del Sureste'
    const a = nombreHoja(largo, usados)
    const b = nombreHoja(largo, usados)
    expect(a).toHaveLength(31)
    expect(b.length).toBeLessThanOrEqual(31)
    expect(b.endsWith(' (2)')).toBe(true)
  })
})

describe('construirLibro', () => {
  const grupos = agrupar([
    item({ nombre: 'Tomate', cantidad: 2, proveedor: verduras, registradoPor: 'Ana' }),
    item({ nombre: 'Cebolla', cantidad: 1.5, proveedor: verduras, comprado: true }),
    item({ nombre: 'Bistec', cantidad: 3, proveedor: carnes }),
    item({ nombre: 'Hielo', cantidad: 4, unidad: 'bolsa' }),
  ])

  it('crea "Resumen" + una hoja por proveedor (incluido "Sin proveedor")', () => {
    const libro = construirLibro({ grupos, fecha: '2026-12-03T18:00:00Z', cerradaPor: 'Luis' })
    expect(libro.SheetNames).toEqual(['Resumen', 'Carnes La Ceiba', 'Verduras Don Pepe', 'Sin proveedor'])
  })

  it('el resumen tiene todos los artículos con cantidades numéricas y se puede leer de vuelta', () => {
    const libro = construirLibro({ grupos, fecha: '2026-12-03T18:00:00Z', cerradaPor: 'Luis' })
    const releido = read(write(libro, { type: 'array', bookType: 'xlsx' }))
    const filas = utils.sheet_to_json<(string | number)[]>(releido.Sheets.Resumen, { header: 1 })

    expect(filas[0]).toEqual(['Compra', expect.stringContaining('3 de diciembre')])
    expect(filas[1]).toEqual(['Cerrada por', 'Luis'])
    expect(filas[2]).toEqual(['Artículos', 4])
    const encabezado = filas.findIndex((f) => f[0] === 'Proveedor')
    const datos = filas.slice(encabezado + 1)
    expect(datos).toHaveLength(4)
    expect(datos).toContainEqual(['Verduras Don Pepe', 'Cebolla', 1.5, 'kg', '', '', 'Sí'])
    expect(datos).toContainEqual(['Sin proveedor', 'Hielo', 4, 'bolsa', '', '', 'No'])
  })

  it('cada hoja de proveedor solo tiene sus artículos', () => {
    const libro = construirLibro({ grupos, fecha: new Date() })
    const filas = utils.sheet_to_json<(string | number)[]>(libro.Sheets['Verduras Don Pepe'], { header: 1 })
    const productos = filas.slice(filas.findIndex((f) => f[0] === 'Producto') + 1).map((f) => f[0])
    expect(productos).toEqual(['Cebolla', 'Tomate'])
  })
})
