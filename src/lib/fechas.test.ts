import { describe, expect, it } from 'vitest'
import { diaCorto, diaRelativo, horaCorta } from './fechas'

// 3 dic 2026, 9:12 en Mérida (UTC-6)
const manana = '2026-12-03T15:12:00Z'
const tarde = '2026-12-03T20:05:00Z'

describe('fechas de los prototipos', () => {
  it('diaCorto', () => expect(diaCorto(manana)).toBe('jue 3 dic'))
  it('horaCorta', () => {
    expect(horaCorta(manana)).toBe('9:12 a. m.')
    expect(horaCorta(tarde)).toBe('2:05 p. m.')
    expect(horaCorta('2026-12-03T06:30:00Z')).toBe('12:30 a. m.')
  })
  it('diaRelativo', () => {
    const ahora = new Date('2026-12-03T20:00:00Z')
    expect(diaRelativo(manana, ahora)).toBe('Hoy')
    expect(diaRelativo('2026-12-02T15:00:00Z', ahora)).toBe('Ayer')
    expect(diaRelativo('2026-11-30T15:00:00Z', ahora)).toBe('lun 30 nov')
  })
})
