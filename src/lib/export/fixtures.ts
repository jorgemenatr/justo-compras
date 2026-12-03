// Datos de prueba compartidos por los tests de export.
import type { ItemExport, ProveedorExport } from './agrupar'

export const verduras: ProveedorExport = { id: 'p-verd', nombre: 'Verduras Don Pepe', telefono_whatsapp: '529990000001' }
export const carnes: ProveedorExport = { id: 'p-carn', nombre: 'Carnes La Ceiba', telefono_whatsapp: '529990000002' }
export const abarrotes: ProveedorExport = { id: 'p-abar', nombre: 'abarrotes el centro', telefono_whatsapp: null }

let n = 0
export function item(parcial: Partial<ItemExport> & Pick<ItemExport, 'nombre'>): ItemExport {
  return {
    id: `i-${++n}`,
    cantidad: 1,
    unidad: 'kg',
    nota: null,
    categoria: null,
    proveedor: null,
    registradoPor: null,
    comprado: false,
    ...parcial,
  }
}
