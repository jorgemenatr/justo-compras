# justo-compras

Sistema de compras para un restaurante. **Lee primero `docs/especificacion.md`** (la especificación completa)
y, cuando exista, `docs/vistas.md` (Parte 2: vistas y design system).

## Estado actual
- [x] Fase 1 — rama `fase-1-base`: scaffold, Supabase, Edge Functions, login por PIN, guards por rol.
- [x] Fase 2 — rama `fase-2-export` (sale de `fase-1-base`): `src/lib/export/` con tests.
- [ ] Fase 3 — vistas. Crear la rama `fase-3-vistas` desde `fase-2-export`.
- [ ] Fase 4 — PWA, `netlify.toml`, `keep-alive.yml`, README de setup.

Nada está mergeado a `main` todavía (cada deploy a producción en Netlify gasta créditos).

## Supabase
- Proyecto: `justo-compras`, ref `sjppyglxtpeqthuuuhgq`, región us-east-1.
- Migraciones aplicadas: `esquema`, `seguridad`, `rpcs`, `advisors` (los archivos de `supabase/migrations/`).
  Cualquier cambio de esquema va como migración NUEVA, en el repo y aplicada al proyecto.
- Seed aplicado (4 proveedores y 17 productos, con teléfonos ficticios). Sin usuarios todavía.
- Edge Functions desplegadas: `login-pin` (verify_jwt=false) y `admin-usuarios` (verify_jwt=true).
- Security advisors en cero. Volver a correrlos después de cada migración.
- Los RPC con permisos elevados viven en el schema `private` (no expuesto); en `public` solo hay wrappers
  `security invoker`. `verificar_pin` y `establecer_pin` solo los ejecuta `service_role`.
- Tras cambiar el esquema, regenera `src/lib/database.types.ts`.

## Convenciones
- UI en español de México; fechas con los helpers de `src/lib/fechas.ts` (America/Merida).
- Datos con TanStack Query; las query keys están centralizadas en `src/hooks/keys.ts`.
- Roles y secciones: `src/routes/permisos.ts` es la fuente única para guards y menú.
- `excel.ts` pesa ~400 kB: impórtalo con `await import()` al exportar.
- Pruebas: `npm test`. Build: `npm run build`. Lint: `npm run lint` (oxlint).
- `.env.local` (no versionado) con `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` (publishable key).

## Pendientes del usuario
- Desactivar "Allow new users to sign up" en el dashboard de Supabase (Authentication).
- Crear el primer admin con `scripts/crear-admin.mjs` (necesita la service_role key; correrlo en su máquina).

## Decisiones por confirmar con el usuario
1. **Choque en la especificación:** "el comprador marca comprados" vs. "nadie modifica items de una compra cerrada".
   Hoy es estricto: `comprado` solo se puede cambiar mientras la compra está abierta. Si la lista con checkboxes se usa
   después de cerrar, habría que permitir `comprado` en la última compra cerrada (cambio en RLS + trigger).
2. **Artículos repetidos:** el mismo producto pedido dos veces sale en dos líneas del WhatsApp/Excel. ¿Sumarlos?
3. Decisiones tomadas sin preguntar (confirmar): no se puede cerrar una compra vacía; comprador/admin pueden leer
   compras cerradas para volver a exportar (empleado solo ve la abierta); `admin-usuarios` tiene además `reactivar`;
   el teléfono del proveedor es opcional; oxlint en vez de ESLint.
