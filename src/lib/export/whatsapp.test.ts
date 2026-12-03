import { describe, expect, it } from 'vitest'
import type { GrupoProveedor } from './agrupar'
import { abarrotes, item, verduras } from './fixtures'
import { mensajeWhatsApp, PLANTILLA, urlWhatsApp, validarTelefono, whatsAppParaGrupo } from './whatsapp'

const grupoVerduras: GrupoProveedor = {
  proveedor: verduras,
  items: [
    item({ nombre: 'Cebolla blanca', cantidad: 1.5, unidad: 'kg', proveedor: verduras }),
    item({ nombre: 'Cilantro', cantidad: 3, unidad: 'manojo', nota: 'fresco', proveedor: verduras }),
    item({ nombre: 'Limón', cantidad: 2, unidad: null, proveedor: verduras }),
  ],
}

describe('mensajeWhatsApp', () => {
  it('incluye saludo, una línea por artículo con cantidad + unidad + producto, y cierre', () => {
    const texto = mensajeWhatsApp(grupoVerduras)
    expect(texto).toBe(
      [
        'Hola, Verduras Don Pepe. ¡Buen día!\nLe compartimos nuestro pedido:',
        '• 1.5 kg de Cebolla blanca\n• 3 manojo de Cilantro (fresco)\n• 2 de Limón',
        PLANTILLA.cierre,
      ].join('\n\n'),
    )
  })

  it('agrega la nota general antes del cierre', () => {
    const texto = mensajeWhatsApp(grupoVerduras, { notaGeneral: '  Entregar antes de las 10  ' })
    expect(texto).toContain('Nota: Entregar antes de las 10\n\n' + PLANTILLA.cierre)
  })

  it('ignora una nota general vacía', () => {
    expect(mensajeWhatsApp(grupoVerduras, { notaGeneral: '   ' })).not.toContain('Nota:')
  })
})

describe('validarTelefono', () => {
  it.each([
    ['529991234567', '529991234567'],
    ['+52 999 123 4567', '529991234567'],
    ['52 (999) 123-45-67', '529991234567'],
    ['5219991234567', '529991234567'], // formato viejo con 1
    ['14155552671', '14155552671'], // EE.UU.
  ])('acepta %s', (entrada, esperado) => {
    expect(validarTelefono(entrada)).toEqual({ ok: true, telefono: esperado })
  })

  it.each([
    [null, 'no tiene teléfono'],
    ['', 'no tiene teléfono'],
    ['9991234567', 'lada de país'],
    ['52999123456', '52 + 10 dígitos'],
    ['5299912345678', '52 + 10 dígitos'],
    ['999-ABC-4567', 'solo debe tener números'],
    ['123456789', '11 a 15 dígitos'],
    ['1234567890123456', '11 a 15 dígitos'],
  ])('rechaza %s', (entrada, mensaje) => {
    const r = validarTelefono(entrada)
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.error).toContain(mensaje)
  })
})

describe('urlWhatsApp', () => {
  it('codifica el texto con encodeURIComponent', () => {
    const url = urlWhatsApp('529991234567', 'Hola & adiós\n• 2 kg de limón #1?')
    expect(url).toBe(
      'https://wa.me/529991234567?text=Hola%20%26%20adi%C3%B3s%0A%E2%80%A2%202%20kg%20de%20lim%C3%B3n%20%231%3F',
    )
    expect(decodeURIComponent(new URL(url).searchParams.get('text')!)).toBe('Hola & adiós\n• 2 kg de limón #1?')
  })
})

describe('whatsAppParaGrupo', () => {
  it('genera texto y URL cuando el teléfono es válido', () => {
    const r = whatsAppParaGrupo(grupoVerduras)
    expect(r.ok).toBe(true)
    if (r.ok) {
      expect(r.telefono).toBe('529990000001')
      expect(r.url.startsWith('https://wa.me/529990000001?text=')).toBe(true)
      expect(new URL(r.url).searchParams.get('text')).toBe(r.texto)
    }
  })

  it('no genera link si el proveedor no tiene teléfono, pero sí el texto', () => {
    const r = whatsAppParaGrupo({ proveedor: abarrotes, items: [item({ nombre: 'Arroz', proveedor: abarrotes })] })
    expect(r.ok).toBe(false)
    expect(r).not.toHaveProperty('url')
    expect(r.texto).toContain('Arroz')
  })

  it('no genera link para el grupo "Sin proveedor"', () => {
    const r = whatsAppParaGrupo({ proveedor: null, items: [item({ nombre: 'Hielo' })] })
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.error).toContain('no tienen proveedor')
  })

  it('no genera link con un teléfono mal capturado', () => {
    const r = whatsAppParaGrupo({ ...grupoVerduras, proveedor: { ...verduras, telefono_whatsapp: '9991234567' } })
    expect(r.ok).toBe(false)
  })
})
