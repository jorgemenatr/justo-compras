#!/usr/bin/env node
// Crea el PRIMER administrador (después, los usuarios se dan de alta desde la app).
// Se corre UNA vez desde tu computadora; la service_role key nunca se guarda en el repo.
//
//   SUPABASE_URL=https://<ref>.supabase.co \
//   SUPABASE_SERVICE_ROLE_KEY=<service_role> \
//   node scripts/crear-admin.mjs "Nombre del admin" 123456
import { createClient } from '@supabase/supabase-js'

const [nombre, pin] = process.argv.slice(2)
const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('Faltan SUPABASE_URL y/o SUPABASE_SERVICE_ROLE_KEY en el entorno.')
  process.exit(1)
}
if (!nombre?.trim() || !/^\d{4,6}$/.test(pin ?? '')) {
  console.error('Uso: node scripts/crear-admin.mjs "Nombre" <PIN de 4 a 6 dígitos>')
  process.exit(1)
}

const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
})

const { data, error } = await admin.auth.admin.createUser({
  email: `emp-${crypto.randomUUID()}@compras.local`,
  email_confirm: true,
  user_metadata: { nombre: nombre.trim() },
})
if (error) {
  console.error('No se pudo crear el usuario en Auth:', error.message)
  process.exit(1)
}

const id = data.user.id
const { error: errorPerfil } = await admin.from('profiles').insert({ id, nombre: nombre.trim(), rol: 'admin' })
const { error: errorPin } = errorPerfil
  ? { error: null }
  : await admin.rpc('establecer_pin', { p_user_id: id, p_pin: pin })

if (errorPerfil || errorPin) {
  console.error('Error al crear perfil/PIN:', (errorPerfil ?? errorPin).message)
  await admin.auth.admin.deleteUser(id)
  process.exit(1)
}

console.log(`Administrador "${nombre.trim()}" creado (${id}).`)
