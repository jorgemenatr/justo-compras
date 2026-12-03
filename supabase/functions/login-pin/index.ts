// Edge Function: login-pin
// Recibe { nombre, pin } (nombre tecleado + PIN de 6 dígitos), valida el PIN
// y devuelve un token_hash de magic link.
// El cliente lo canjea con supabase.auth.verifyOtp({ token_hash, type: 'magiclink' }).
//
// Se despliega con verify_jwt = false: la autenticación ES el PIN.
import { createClient } from 'npm:@supabase/supabase-js@2'

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const PIN_RE = /^\d{6}$/

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json' },
  })
}

type ResultadoPin = {
  ok: boolean
  user_id?: string
  motivo?: 'credenciales' | 'bloqueado'
  bloqueado_hasta?: string
  intentos_restantes?: number
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  if (req.method !== 'POST') return json({ error: 'Método no permitido' }, 405)

  let body: { nombre?: unknown; pin?: unknown }
  try {
    body = await req.json()
  } catch {
    return json({ error: 'Solicitud inválida' }, 400)
  }

  const { nombre, pin } = body ?? {}
  if (typeof nombre !== 'string' || !nombre.trim() || nombre.length > 60) {
    return json({ error: 'Escribe tu nombre' }, 400)
  }
  if (typeof pin !== 'string' || !PIN_RE.test(pin)) {
    return json({ error: 'El PIN debe tener 6 dígitos' }, 400)
  }

  const admin = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  )

  // 1-3. Nombre -> usuario, bloqueo, bcrypt y conteo de intentos (atómico en Postgres).
  const { data, error } = await admin.rpc('verificar_pin_nombre', { p_nombre: nombre, p_pin: pin })
  if (error) {
    console.error('verificar_pin', error)
    return json({ error: 'Error del servidor' }, 500)
  }

  const resultado = data as ResultadoPin
  if (!resultado.ok || !resultado.user_id) {
    if (resultado.motivo === 'bloqueado') {
      return json(
        {
          error: 'Demasiados intentos. Espera unos minutos e intenta de nuevo.',
          bloqueado_hasta: resultado.bloqueado_hasta,
        },
        423,
      )
    }
    return json(
      { error: 'Nombre o PIN incorrecto', intentos_restantes: resultado.intentos_restantes ?? null },
      401,
    )
  }

  // 4. Magic link generado con la Admin API (no se envía ningún correo).
  const { data: usuario, error: errorUsuario } = await admin.auth.admin.getUserById(resultado.user_id)
  if (errorUsuario || !usuario.user?.email) {
    console.error('getUserById', errorUsuario)
    return json({ error: 'Error del servidor' }, 500)
  }

  const { data: link, error: errorLink } = await admin.auth.admin.generateLink({
    type: 'magiclink',
    email: usuario.user.email,
  })
  if (errorLink || !link.properties?.hashed_token) {
    console.error('generateLink', errorLink)
    return json({ error: 'Error del servidor' }, 500)
  }

  return json({ token_hash: link.properties.hashed_token })
})
