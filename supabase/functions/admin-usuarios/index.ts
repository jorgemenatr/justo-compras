// Edge Function: admin-usuarios (solo rol admin)
// Acciones (POST JSON):
//   { accion: 'crear',       nombre, rol, pin, departamento? }
//   { accion: 'cambiar_pin', user_id, pin }       -> también quita el bloqueo
//   { accion: 'desactivar',  user_id }
//   { accion: 'reactivar',   user_id }
import { createClient } from 'npm:@supabase/supabase-js@2'

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const PIN_RE = /^\d{6}$/
const ROLES = ['admin', 'empleado', 'comprador'] as const
type Rol = (typeof ROLES)[number]
const DEPARTAMENTOS = ['Cocina', 'Barra', 'Panadería', 'Meseros'] as const
type Departamento = (typeof DEPARTAMENTOS)[number]

// Duración del "ban" en Auth para usuarios desactivados (~100 años).
const BAN_PERMANENTE = '876000h'

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json' },
  })
}

const admin = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  { auth: { persistSession: false, autoRefreshToken: false } },
)

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  if (req.method !== 'POST') return json({ error: 'Método no permitido' }, 405)

  // --- Verificar que quien llama es un admin activo -----------------------
  const jwt = req.headers.get('Authorization')?.replace(/^Bearer\s+/i, '')
  if (!jwt) return json({ error: 'No autenticado' }, 401)

  const { data: auth, error: errorAuth } = await admin.auth.getUser(jwt)
  if (errorAuth || !auth.user) return json({ error: 'No autenticado' }, 401)
  const callerId = auth.user.id

  const { data: perfil } = await admin
    .from('profiles')
    .select('rol, activo')
    .eq('id', callerId)
    .maybeSingle()
  if (!perfil || !perfil.activo || perfil.rol !== 'admin') {
    return json({ error: 'Solo un administrador puede hacer esto' }, 403)
  }

  // --- Acción -------------------------------------------------------------
  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return json({ error: 'Solicitud inválida' }, 400)
  }

  switch (body.accion) {
    case 'crear':
      return crear(body)
    case 'cambiar_pin':
      return cambiarPin(body)
    case 'desactivar':
      return cambiarActivo(body, false, callerId)
    case 'reactivar':
      return cambiarActivo(body, true, callerId)
    default:
      return json({ error: 'Acción no válida' }, 400)
  }
})

async function crear(body: Record<string, unknown>) {
  const nombre = typeof body.nombre === 'string' ? body.nombre.trim() : ''
  const rol = body.rol as Rol
  const pin = body.pin
  const departamento = (body.departamento ?? null) as Departamento | null

  if (!nombre || nombre.length > 60) return json({ error: 'Nombre inválido' }, 400)
  if (!ROLES.includes(rol)) return json({ error: 'Rol inválido' }, 400)
  if (departamento !== null && !DEPARTAMENTOS.includes(departamento)) {
    return json({ error: 'Departamento inválido' }, 400)
  }
  if (typeof pin !== 'string' || !PIN_RE.test(pin)) {
    return json({ error: 'El PIN debe tener 6 dígitos' }, 400)
  }

  // Email sintético: nunca se usa para mandar correos ni para password.
  const email = `emp-${crypto.randomUUID()}@compras.local`
  const { data: creado, error: errorCrear } = await admin.auth.admin.createUser({
    email,
    email_confirm: true,
    user_metadata: { nombre },
  })
  if (errorCrear || !creado.user) {
    console.error('createUser', errorCrear)
    return json({ error: 'No se pudo crear el usuario' }, 500)
  }
  const userId = creado.user.id

  const { error: errorPerfil } = await admin
    .from('profiles')
    .insert({ id: userId, nombre, rol, departamento })
  const { error: errorPin } = errorPerfil
    ? { error: null }
    : await admin.rpc('establecer_pin', { p_user_id: userId, p_pin: pin })

  if (errorPerfil || errorPin) {
    console.error('crear perfil/pin', errorPerfil ?? errorPin)
    await admin.auth.admin.deleteUser(userId) // borra también el perfil (cascade)
    // El login es por nombre: no puede haber dos personas con el mismo.
    if (errorPerfil?.code === '23505') {
      return json({ error: 'Ya existe un usuario con ese nombre. Agrega el apellido.' }, 409)
    }
    return json({ error: 'No se pudo crear el usuario' }, 500)
  }

  return json({ id: userId, nombre, rol, departamento }, 201)
}

async function cambiarPin(body: Record<string, unknown>) {
  const { user_id, pin } = body
  if (typeof user_id !== 'string' || !UUID_RE.test(user_id)) {
    return json({ error: 'Usuario inválido' }, 400)
  }
  if (typeof pin !== 'string' || !PIN_RE.test(pin)) {
    return json({ error: 'El PIN debe tener 6 dígitos' }, 400)
  }

  const { data: existe } = await admin.from('profiles').select('id').eq('id', user_id).maybeSingle()
  if (!existe) return json({ error: 'El usuario no existe' }, 404)

  const { error } = await admin.rpc('establecer_pin', { p_user_id: user_id, p_pin: pin })
  if (error) {
    console.error('establecer_pin', error)
    return json({ error: 'No se pudo cambiar el PIN' }, 500)
  }
  return json({ ok: true })
}

async function cambiarActivo(body: Record<string, unknown>, activo: boolean, callerId: string) {
  const { user_id } = body
  if (typeof user_id !== 'string' || !UUID_RE.test(user_id)) {
    return json({ error: 'Usuario inválido' }, 400)
  }
  if (!activo && user_id === callerId) {
    return json({ error: 'No puedes desactivarte a ti mismo' }, 400)
  }

  const { data: actualizado, error } = await admin
    .from('profiles')
    .update({ activo })
    .eq('id', user_id)
    .select('id')
    .maybeSingle()
  if (error) {
    console.error('update profiles', error)
    return json({ error: 'No se pudo actualizar el usuario' }, 500)
  }
  if (!actualizado) return json({ error: 'El usuario no existe' }, 404)

  // El ban impide renovar la sesión: el usuario desactivado queda fuera
  // en cuanto expire su access token (y RLS ya le niega todo desde ahora).
  const { error: errorBan } = await admin.auth.admin.updateUserById(user_id, {
    ban_duration: activo ? 'none' : BAN_PERMANENTE,
  })
  if (errorBan) console.error('updateUserById ban', errorBan)

  return json({ ok: true })
}
