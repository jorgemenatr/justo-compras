/** Toda la app muestra fechas en la hora de Mérida. */
export const ZONA_HORARIA = 'America/Merida'
export const LOCALE = 'es-MX'

/** "YYYY-MM-DD" en la zona horaria de Mérida. */
export function fechaISO(fecha: Date | string = new Date()): string {
  // en-CA formatea como YYYY-MM-DD
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: ZONA_HORARIA,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(fecha))
}

/** Ej. "martes 3 de diciembre, 14:05" */
export function fechaHoraLarga(fecha: Date | string): string {
  return new Intl.DateTimeFormat(LOCALE, {
    timeZone: ZONA_HORARIA,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(fecha))
}

/** Ej. "14:05" */
export function hora(fecha: Date | string): string {
  return new Intl.DateTimeFormat(LOCALE, {
    timeZone: ZONA_HORARIA,
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(fecha))
}

function partes(fecha: Date | string, opciones: Intl.DateTimeFormatOptions) {
  const p: Record<string, string> = {}
  for (const x of new Intl.DateTimeFormat(LOCALE, { timeZone: ZONA_HORARIA, ...opciones }).formatToParts(new Date(fecha))) {
    p[x.type] = x.value.replace(/\.$/, '')
  }
  return p
}

/** Ej. "jue 3 dic" */
export function diaCorto(fecha: Date | string): string {
  const p = partes(fecha, { weekday: 'short', day: 'numeric', month: 'short' })
  return `${p.weekday} ${p.day} ${p.month}`
}

/** Ej. "9:12 a. m." (formato de los prototipos). */
export function horaCorta(fecha: Date | string): string {
  const p = partes(fecha, { hour: 'numeric', minute: '2-digit', hourCycle: 'h23' })
  const h = Number(p.hour)
  return `${h % 12 || 12}:${p.minute} ${h < 12 ? 'a. m.' : 'p. m.'}`
}

/** "Hoy", "Ayer" o "lun 1 dic", según la fecha en Mérida. */
export function diaRelativo(fecha: Date | string, ahora: Date = new Date()): string {
  const dia = fechaISO(fecha)
  if (dia === fechaISO(ahora)) return 'Hoy'
  if (dia === fechaISO(new Date(ahora.getTime() - 86_400_000))) return 'Ayer'
  return diaCorto(fecha)
}

/** Hoy en Mérida, ej. "jue 3 dic". */
export function hoyCorto(): string {
  return diaCorto(new Date())
}
