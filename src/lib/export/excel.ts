// Genera el .xlsx de la compra en el navegador con SheetJS.
// Este módulo pesa (~400 kB): impórtalo con `await import('./excel')` al exportar.
import { utils, writeFile, type WorkBook, type WorkSheet } from 'xlsx'
import { fechaHoraLarga, fechaISO } from '../fechas'
import { nombreGrupo, type GrupoProveedor, type ItemExport } from './agrupar'

export type DatosCompraExcel = {
  grupos: GrupoProveedor[]
  /** Fecha de cierre de la compra (o la actual). */
  fecha: Date | string
  cerradaPor?: string | null
}

const HOJA_RESUMEN = 'Resumen'
const MAX_NOMBRE_HOJA = 31

/** compra_YYYY-MM-DD.xlsx (fecha en hora de Mérida). */
export function nombreArchivo(fecha: Date | string): string {
  return `compra_${fechaISO(fecha)}.xlsx`
}

/** Nombre de hoja válido para Excel (máx. 31 caracteres, sin []:*?/\) y único. */
export function nombreHoja(nombre: string, usados: Set<string>): string {
  const limpio = nombre.replace(/[[\]:*?/\\]/g, ' ').replace(/\s+/g, ' ').trim() || 'Proveedor'
  let candidato = limpio.slice(0, MAX_NOMBRE_HOJA)
  for (let n = 2; usados.has(candidato.toLowerCase()); n++) {
    const sufijo = ` (${n})`
    candidato = limpio.slice(0, MAX_NOMBRE_HOJA - sufijo.length) + sufijo
  }
  usados.add(candidato.toLowerCase())
  return candidato
}

const COLUMNAS_ITEM = ['Producto', 'Cantidad', 'Unidad', 'Nota', 'Registró', 'Comprado'] as const

function filaItem(item: ItemExport): (string | number)[] {
  return [
    item.nombre,
    item.cantidad,
    item.unidad ?? '',
    item.nota ?? '',
    item.registradoPor ?? '',
    item.comprado ? 'Sí' : 'No',
  ]
}

function anchos(filas: (string | number)[][]): WorkSheet['!cols'] {
  const n = Math.max(...filas.map((f) => f.length))
  return Array.from({ length: n }, (_, c) => ({
    wch: Math.min(50, Math.max(8, ...filas.map((f) => String(f[c] ?? '').length + 2))),
  }))
}

function hoja(filas: (string | number)[][]): WorkSheet {
  const ws = utils.aoa_to_sheet(filas)
  ws['!cols'] = anchos(filas)
  return ws
}

/** Arma el libro: hoja "Resumen" con todo + una hoja por proveedor. */
export function construirLibro({ grupos, fecha, cerradaPor }: DatosCompraExcel): WorkBook {
  const libro = utils.book_new()
  const total = grupos.reduce((n, g) => n + g.items.length, 0)

  // --- Resumen -------------------------------------------------------------
  const resumen: (string | number)[][] = [
    ['Compra', fechaHoraLarga(fecha)],
    ...(cerradaPor ? [['Cerrada por', cerradaPor]] : []),
    ['Artículos', total],
    [],
    ['Proveedor', ...COLUMNAS_ITEM],
    ...grupos.flatMap((g) => g.items.map((i) => [nombreGrupo(g), ...filaItem(i)])),
  ]
  const usados = new Set<string>([HOJA_RESUMEN.toLowerCase()])
  utils.book_append_sheet(libro, hoja(resumen), HOJA_RESUMEN)

  // --- Una hoja por proveedor ---------------------------------------------
  for (const grupo of grupos) {
    const filas: (string | number)[][] = [
      ['Proveedor', nombreGrupo(grupo)],
      ...(grupo.proveedor?.telefono_whatsapp ? [['WhatsApp', grupo.proveedor.telefono_whatsapp]] : []),
      [],
      [...COLUMNAS_ITEM],
      ...grupo.items.map(filaItem),
    ]
    utils.book_append_sheet(libro, hoja(filas), nombreHoja(nombreGrupo(grupo), usados))
  }

  return libro
}

/** Genera y descarga el archivo en el navegador. */
export function descargarExcel(datos: DatosCompraExcel): void {
  writeFile(construirLibro(datos), nombreArchivo(datos.fecha), { compression: true })
}
