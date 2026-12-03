#!/usr/bin/env node
// Crea los usuarios de ejemplo de los prototipos del handoff (todos con PIN 123456).
// Si un usuario ya existe (mismo nombre) se salta. Bórralos cuando cargues a la gente real.
//
//   SUPABASE_URL=https://<ref>.supabase.co \
//   SUPABASE_SERVICE_ROLE_KEY=<service_role> \
//   node scripts/crear-usuarios-demo.mjs
import { createClient } from '@supabase/supabase-js'

const PIN = '123456'
const USUARIOS = [
  { nombre: 'Ana López', rol: 'empleado', departamento: 'Cocina' },
  { nombre: 'Luis Pech', rol: 'empleado', departamento: 'Panadería' },
  { nombre: 'Marco Chan', rol: 'empleado', departamento: 'Barra' },
  { nombre: 'Sofía Canul', rol: 'empleado', departamento: 'Meseros' },
  { nombre: 'Comprador Demo', rol: 'comprador', departamento: null },
]

const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env
if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('Faltan SUPABASE_URL y/o SUPABASE_SERVICE_ROLE_KEY en el entorno.')
  process.exit(1)
}

const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
})

for (const u of USUARIOS) {
  const { data: existe } = await admin.from('profiles').select('id').eq('nombre', u.nombre).maybeSingle()
  if (existe) {
    console.log(`= ${u.nombre} ya existe`)
    continue
  }

  const { data, error } = await admin.auth.admin.createUser({
    email: `emp-${crypto.randomUUID()}@compras.local`,
    email_confirm: true,
    user_metadata: { nombre: u.nombre },
  })
  if (error) {
    console.error(`x ${u.nombre}:`, error.message)
    process.exitCode = 1
    continue
  }

  const id = data.user.id
  const { error: errorPerfil } = await admin.from('profiles').insert({ id, ...u })
  const { error: errorPin } = errorPerfil
    ? { error: null }
    : await admin.rpc('establecer_pin', { p_user_id: id, p_pin: PIN })

  if (errorPerfil || errorPin) {
    console.error(`x ${u.nombre}:`, (errorPerfil ?? errorPin).message)
    await admin.auth.admin.deleteUser(id)
    process.exitCode = 1
    continue
  }
  console.log(`+ ${u.nombre} (${u.rol}${u.departamento ? ', ' + u.departamento : ''})`)
}
