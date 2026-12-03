import type { GrupoProveedor, ItemExport } from './agrupar'
import { cantidadConUnidad } from './formato'

// ---------------------------------------------------------------------------
// Plantilla del mensaje. Edita aquí el texto que reciben los proveedores.
// ---------------------------------------------------------------------------
export const PLANTILLA = {
  saludo: (nombreProveedor: string) => `Hola, ${nombreProveedor}. ¡Buen día!\nLe compartimos nuestro pedido:`,
  linea: (item: ItemExport) => {
    const base = `• ${cantidadConUnidad(item.cantidad, item.unidad)} de ${item.nombre}`
    return item.nota ? `${base} (${item.nota})` : base
  },
  notaGeneral: (nota: string) => `Nota: ${nota}`,
  cierre: '¿Nos confirma, por favor? ¡Gracias!',
}

export type OpcionesMensaje = {
  /** Nota extra que se agrega después de la lista. */
  notaGeneral?: string
}

/** Arma el texto del mensaje para un proveedor. */
export function mensajeWhatsApp(grupo: GrupoProveedor, opciones: OpcionesMensaje = {}): string {
  const nombre = grupo.proveedor?.nombre ?? ''
  const partes = [PLANTILLA.saludo(nombre), grupo.items.map(PLANTILLA.linea).join('\n')]

  const nota = opciones.notaGeneral?.trim()
  if (nota) partes.push(PLANTILLA.notaGeneral(nota))

  partes.push(PLANTILLA.cierre)
  return partes.join('\n\n')
}

// ---------------------------------------------------------------------------
// Teléfonos
// ---------------------------------------------------------------------------
export type ValidacionTelefono = { ok: true; telefono: string } | { ok: false; error: string }

/**
 * Valida y normaliza un teléfono para wa.me (solo dígitos, con lada de país).
 * - Se aceptan espacios, guiones, paréntesis y "+" al escribirlo; se quitan.
 * - México: 52 + 10 dígitos. El formato viejo 521 + 10 dígitos se normaliza a 52.
 * - Otros países: 11 a 15 dígitos incluyendo lada.
 */
export function validarTelefono(entrada: string | null | undefined): ValidacionTelefono {
  if (!entrada?.trim()) {
    return { ok: false, error: 'El proveedor no tiene teléfono de WhatsApp.' }
  }
  if (/[^\d\s\-()+.]/.test(entrada)) {
    return { ok: false, error: 'El teléfono solo debe tener números.' }
  }

  let digitos = entrada.replace(/\D/g, '')

  if (digitos.length === 10) {
    return { ok: false, error: 'Falta la lada de país: para México agrega 52 al inicio.' }
  }

  if (digitos.startsWith('52')) {
    if (digitos.length === 13 && digitos.startsWith('521')) digitos = '52' + digitos.slice(3)
    if (digitos.length !== 12) {
      return { ok: false, error: 'Un número de México debe tener 52 + 10 dígitos.' }
    }
    return { ok: true, telefono: digitos }
  }

  if (digitos.length < 11 || digitos.length > 15) {
    return { ok: false, error: 'El teléfono debe tener la lada de país y de 11 a 15 dígitos.' }
  }
  return { ok: true, telefono: digitos }
}

/** URL wa.me con el texto ya escrito. Asume un teléfono ya validado. */
export function urlWhatsApp(telefono: string, texto: string): string {
  return `https://wa.me/${telefono}?text=${encodeURIComponent(texto)}`
}

// ---------------------------------------------------------------------------
// Todo junto, por proveedor
// ---------------------------------------------------------------------------
export type ResultadoWhatsApp =
  | { ok: true; texto: string; url: string; telefono: string }
  /** Sin link, pero con el texto para poder copiarlo a mano. */
  | { ok: false; texto: string; error: string }

export function whatsAppParaGrupo(grupo: GrupoProveedor, opciones: OpcionesMensaje = {}): ResultadoWhatsApp {
  const texto = mensajeWhatsApp(grupo, opciones)

  if (!grupo.proveedor) {
    return { ok: false, texto, error: 'Estos artículos no tienen proveedor asignado.' }
  }

  const tel = validarTelefono(grupo.proveedor.telefono_whatsapp)
  if (!tel.ok) return { ok: false, texto, error: tel.error }

  return { ok: true, texto, telefono: tel.telefono, url: urlWhatsApp(tel.telefono, texto) }
}

