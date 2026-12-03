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
