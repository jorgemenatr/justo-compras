import { FunctionsHttpError } from '@supabase/supabase-js'
import { hora } from '../../lib/fechas'
import { supabase } from '../../lib/supabase'

type RespuestaError = {
  error?: string
  intentos_restantes?: number | null
  bloqueado_hasta?: string
}

/** Error con mensaje listo para mostrar al usuario. */
export class ErrorLogin extends Error {}

/**
 * Valida nombre + PIN con la Edge Function `login-pin` y canjea el token por
 * una sesión normal de Supabase (que queda guardada en el dispositivo).
 */
export async function loginConPin(nombre: string, pin: string): Promise<void> {
  const { data, error } = await supabase.functions.invoke<{ token_hash: string }>('login-pin', {
    body: { nombre: nombre.trim(), pin },
  })

  if (error) {
    throw new ErrorLogin(await mensajeDeError(error))
  }
  if (!data?.token_hash) {
    throw new ErrorLogin('No se pudo iniciar sesión. Intenta de nuevo.')
  }

  const { error: errorOtp } = await supabase.auth.verifyOtp({
    token_hash: data.token_hash,
    type: 'magiclink',
  })
  if (errorOtp) {
    throw new ErrorLogin('No se pudo iniciar sesión. Intenta de nuevo.')
  }
}

async function mensajeDeError(error: unknown): Promise<string> {
  if (!(error instanceof FunctionsHttpError)) {
    return 'Sin conexión. Revisa tu internet e intenta de nuevo.'
  }

  const respuesta = error.context as Response
  let cuerpo: RespuestaError = {}
  try {
    cuerpo = await respuesta.json()
  } catch {
    /* cuerpo vacío */
  }

  if (respuesta.status === 423) {
    return cuerpo.bloqueado_hasta
      ? `Demasiados intentos. Podrás volver a intentar a las ${hora(cuerpo.bloqueado_hasta)}.`
      : 'Demasiados intentos. Espera unos minutos e intenta de nuevo.'
  }

  if (respuesta.status === 401) {
    const restantes = cuerpo.intentos_restantes
    if (typeof restantes === 'number') {
      return restantes === 1
        ? 'Nombre o PIN incorrecto. Te queda 1 intento.'
        : `Nombre o PIN incorrecto. Te quedan ${restantes} intentos.`
    }
    return 'Nombre o PIN incorrecto.'
  }

  return cuerpo.error ?? 'Ocurrió un error. Intenta de nuevo.'
}
